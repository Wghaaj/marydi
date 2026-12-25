const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function load(file) {
  const api = {};
  new Function("exports", "require", ts.transpile(fs.readFileSync(file, "utf8"), {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  }, file))(api, require);
  return api;
}

test("small product images use responsive URLs and preserve the original path", () => {
  const Photo = load("app/ui/product-photo.tsx").default;
  const props = { alt: "Rose", sizes: "96px" };
  const local = Photo({ ...props, src: "/images/rose.JPG" }).props;
  assert.match(local.srcSet, /_next\/image/);
  assert.equal(local.loading, "lazy");
  const remote = Photo({ ...props, src: "https://res.cloudinary.com/demo/image/upload/v123/a.jpg" }).props;
  assert.match(remote.srcSet, /w_96\/v123\/a.jpg 96w/);
  assert.match(remote.srcSet, /w_640\/v123\/a.jpg 640w/);
  const other = "https://example.org/photo.jpg";
  assert.equal(Photo({ ...props, src: other }).props.src, other);
});

test("public forms block cross-site submissions, oversized requests and bursts", () => {
  const { guardForm } = load("app/lib/request-guard.ts");
  const submit = (extra = {}, route = "contact") => guardForm({
    headers: new Headers({ "content-type": "application/json", "x-real-ip": "192.0.2.2", ...extra }),
  }, route);
  assert.equal(submit({ "sec-fetch-site": "cross-site" }).status, 403);
  assert.equal(submit({ "content-type": "text/plain" }).status, 415);
  assert.equal(submit({ "content-length": "160000" }).status, 413);
  for (let i = 0; i < 5; i++) assert.equal(submit(), undefined);
  assert.equal(submit().status, 429);
  assert.equal(submit({}, "checkout"), undefined);
  assert.equal(submit({ "x-real-ip": "192.0.2.3" }), undefined);
});

test("admin-only access requires enrollment when enforcement is active", () => {
  const { canManageShop } = load("app/lib/admin-access.ts");
  const original = process.env.REQUIRE_ADMIN_2FA;
  try {
    delete process.env.REQUIRE_ADMIN_2FA;
    assert.equal(canManageShop({ role: "admin" }), true);
    process.env.REQUIRE_ADMIN_2FA = "true";
    assert.equal(canManageShop(), false);
    assert.equal(canManageShop({ role: "user", twoFactorEnabled: true }), false);
    assert.equal(canManageShop({ role: "admin", twoFactorEnabled: false }), false);
    assert.equal(canManageShop({ role: "admin", twoFactorEnabled: true }), true);
  } finally {
    if (original === undefined) delete process.env.REQUIRE_ADMIN_2FA;
    else process.env.REQUIRE_ADMIN_2FA = original;
  }
});
