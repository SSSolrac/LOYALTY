import test from "node:test";
import assert from "node:assert/strict";

import { validateCheckout } from "../src/services/checkoutValidation.js";

function basePayload(overrides = {}) {
  return {
    orderType: "takeout",
    paymentMethod: "cash",
    items: [{ id: "1", code: "ITEM-1", name: "Latte", qty: 1, price: 100 }],
    customer: { name: "Test User", phone: "09171234567", address: "" },
    receiptImageUrl: "",
    ...overrides,
  };
}

test("delivery requires address", async () => {
  const payload = basePayload({ orderType: "delivery", customer: { name: "A", phone: "1", address: "" } });
  const result = await validateCheckout(payload);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.address);
});

test("pickup does not require address", async () => {
  const payload = basePayload({ orderType: "pickup", customer: { name: "A", phone: "1", address: "" } });
  const result = await validateCheckout(payload);
  assert.equal(result.isValid, true);
  assert.equal(Boolean(result.errors.address), false);
});

test("takeout does not require address", async () => {
  const payload = basePayload({ orderType: "takeout", customer: { name: "A", phone: "1", address: "" } });
  const result = await validateCheckout(payload);
  assert.equal(result.isValid, true);
  assert.equal(Boolean(result.errors.address), false);
});

test("dine_in does not require address", async () => {
  const payload = basePayload({ orderType: "dine_in", customer: { name: "A", phone: "1", address: "" } });
  const result = await validateCheckout(payload);
  assert.equal(result.isValid, true);
  assert.equal(Boolean(result.errors.address), false);
});

test("non-cash requires receipt", async () => {
  const missingReceipt = await validateCheckout(basePayload({ paymentMethod: "gcash", receiptImageUrl: "" }));
  assert.equal(missingReceipt.isValid, false);
  assert.ok(missingReceipt.errors.receipt);

  const withReceipt = await validateCheckout(
    basePayload({ paymentMethod: "gcash", receiptImageUrl: "data:image/png;base64,ZmFrZQ==" })
  );
  assert.equal(withReceipt.isValid, true);
  assert.equal(Boolean(withReceipt.errors.receipt), false);
});
