const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");

function fixture() {
  const data = new Map();
  const storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const api = {};
  const source = fs.readFileSync("app/context/cart-storage.ts", "utf8");
  new Function("exports", "localStorage", ts.transpile(source, {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }))(api, storage);
  const cart = [{ id: 7, quantity: 2 }];
  storage.setItem("cart", JSON.stringify(cart));
  api.rememberCheckout(11, cart);
  return { ...api, storage, cart };
}

test("checkout preserves items until the matching confirmation and clears once", () => {
  const { storage, cart, finishCheckout } = fixture();
  assert.equal(finishCheckout(10), false);
  assert.deepEqual(JSON.parse(storage.getItem("cart")), cart);
  assert.equal(finishCheckout(11), true);
  assert.equal(storage.getItem("cart"), null);
  storage.setItem("cart", JSON.stringify(cart));
  assert.equal(finishCheckout(11), false);
  assert.deepEqual(JSON.parse(storage.getItem("cart")), cart);
});

test("a changed cart survives an earlier order confirmation", () => {
  const { storage, finishCheckout } = fixture();
  storage.setItem("cart", '[{"id":42}]');
  assert.equal(finishCheckout(11), false);
  assert.equal(storage.getItem("cart"), '[{"id":42}]');
});
