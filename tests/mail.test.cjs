// Run with node --test tests/mail.test.cjs. No credentials, database or network.
const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");

function fixture() {
  const messages = [], jobs = [], errors = [];
  const shop = "shop@example.org";
  const order = {
    id: 1, email: "buyer@example.org", fullname: "Buyer", phone: "private-phone",
    total: "15.00", shippingcost: 3, fulfilmentmethod: "DELIVERY",
    status: "PENDING", paymentstatus: "PENDING", stripecheckoutsessionid: "cs_test",
    orderitem: [{ product: { name: "Rose" }, price: 6, quantity: 2,
      scent: { name: "Mint" }, orderitemcolour: [], customrequest: "<script>" }],
  };
  const matches = where => Object.entries(where).every(([k,v]) => order[k] === v);
  const prisma = {
    product: { findMany: async () => [{ id: 1, name: "Rose", price: 6 }] },
    customerorder: {
      updateMany: async ({ where, data }) => {
        if (!matches(where)) return { count: 0 };
        Object.assign(order, data);
        return { count: 1 };
      },
      findFirst: async ({ where }) => matches(where) ? order : null,
      findFirstOrThrow: async ({ where }) => { assert.ok(matches(where)); return order; },
    },
  };
  const modules = {
    "next/server": { after: fn => jobs.push(fn) },
    "better-auth": { betterAuth: options => options },
    "better-auth/adapters/prisma": { prismaAdapter: () => null },
    "better-auth/plugins": { admin: () => ({ endpoints: {} }), twoFactor: () => null },
    "@/app/lib/prisma": prisma,
    nodemailer: { createTransport: () => ({ sendMail: async mail => {
      if (mail.to.address === "fail@example.org") throw new Error("private SMTP response");
      messages.push(mail);
    } }) },
  };
  function load(path) {
    const code = ts.transpile(fs.readFileSync("app/" + path + ".ts", "utf8"), {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true,
    });
    const out = {};
    new Function("require", "exports", "process", "console", code)(
      key => modules[key], out,
      { env: { CONTACT_EMAIL: shop, CONTACT_EMAIL_APP_PASSWORD: "fake" } },
      { error: (...args) => errors.push(args.join(" ")) });
    return out;
  }
  modules["./mail"] = modules["@/app/lib/mail"] = load("lib/mail");
  modules["@/app/lib/request-guard"] = load("lib/request-guard");
  modules["./order-mail"] = load("lib/order-mail");
  return { messages, jobs, order, errors, load, shop, flush: () => Promise.all(jobs.splice(0).map(fn => fn())) };
}

test("reset and verification links go only to the customer", async () => {
  const f = fixture();
  const { auth } = f.load("lib/auth");
  const data = { user: { email: f.order.email, name: "<Buyer>" }, url: "https://example.org/a?x=1&y=2" };
  await auth.emailAndPassword.sendResetPassword(data);
  await auth.emailVerification.sendVerificationEmail(data);
  await f.flush();
  assert.equal(f.messages.length, 2);
  for (const m of f.messages) {
    assert.equal(m.to.address, data.user.email);
    assert.ok(m.text.includes(data.url));
    assert.match(m.html, /x=1&amp;y=2/);
    assert.ok(!m.html.includes("<Buyer>"));
  }
});

test("contact and unpaid requests go to the shop only", async () => {
  const f = fixture();
  const body = { name: "A", firstName: "A", lastName: "B", email: f.order.email,
    phone: "+441234567890", message: "Hello", items: [{ id: 1, quantity: 2 }] };
  for (const path of ["contact", "order-request"]) {
    const { POST } = f.load("api/" + path + "/route");
    assert.equal((await POST({ headers: new Headers({ "content-type": "application/json" }), json: async () => body })).status, 200);
    assert.equal((await POST({ headers: new Headers({ "content-type": "application/json" }), json: async () => ({ ...body, email: "a@x.io,b@x.io" }) })).status, 400);
  }
  assert.equal(f.messages.length, 2);
  assert.ok(f.messages.every(m => m.to.address === f.shop && m.replyTo.address === body.email));
  assert.match(f.messages[1].text, /£12.00/);
});

const session = { id: "cs_test", metadata: { orderId: "1" }, currency: "gbp",
  amount_total: 1500, payment_status: "paid", mode: "payment" };

test("only the first matching paid session schedules notifications", async () => {
  const f = fixture();
  const pay = f.load("lib/confirm-payment").confirmPayment;
  for (const bad of [{ id: "other" }, { payment_status: "unpaid" }, { amount_total: 100 }]) {
    await assert.rejects(pay({ ...session, ...bad }));
  }
  assert.equal(f.jobs.length, 0);
  await Promise.all([pay(session), pay(session)]);
  await pay(session);
  assert.equal(f.jobs.length, 1);
  await f.flush();
  assert.equal(f.messages.length, 2);
  const [buyer, shop] = f.messages;
  assert.equal(buyer.to.address, f.order.email);
  assert.match(buyer.text, /£15.00/);
  assert.ok(!buyer.text.includes(f.order.phone));
  assert.ok(!buyer.html.includes("<script>"));
  assert.equal(shop.to.address, f.shop);
  assert.ok(shop.text.includes(f.order.phone));
});

test("customer SMTP failure preserves payment and shop notification", async () => {
  const f = fixture();
  f.order.email = "fail@example.org";
  await f.load("lib/confirm-payment").confirmPayment(session);
  await f.flush();
  assert.equal(f.order.paymentstatus, "PAID");
  assert.equal(f.messages[0].to.address, f.shop);
  assert.match(f.errors.join(" "), /customer/);
  assert.doesNotMatch(f.errors.join(" "), /private SMTP|@/);
});
