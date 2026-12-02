import { test } from "node:test";
import assert from "node:assert/strict";
import { MEAL_CARD_LIMIT, splitPayment, listPayments, isExpiryValid, isCardValid } from "./payment.js";

const now = new Date(2026, 11, 2); // 2 December 2026
const card = { name: "Jane Smith", number: "4242 4242 4242 4242", expiry: "12/28", cvv: "123" };

test("without a Ticket Resto card, the other method pays everything", () => {
  assert.deepEqual(splitPayment(42, false), { mealCard: 0, rest: 42 });
});

test("below or at the limit, the Ticket Resto card pays everything", () => {
  assert.deepEqual(splitPayment(16.8, true), { mealCard: 16.8, rest: 0 });
  assert.deepEqual(splitPayment(MEAL_CARD_LIMIT, true), { mealCard: MEAL_CARD_LIMIT, rest: 0 });
});

test("above the limit, the other method pays the rest", () => {
  assert.deepEqual(splitPayment(25.01, true), { mealCard: 25, rest: 0.01 });
  assert.deepEqual(splitPayment(42, true), { mealCard: 25, rest: 17 });
});

test("the two parts always add up to the total, to the cent", () => {
  for (let cents = 0; cents <= 10000; cents++) {
    const { mealCard, rest } = splitPayment(cents / 100, true);
    assert.equal(Math.round(mealCard * 100) + Math.round(rest * 100), cents);
  }
});

test("the receipt only lists methods that paid something", () => {
  assert.deepEqual(listPayments({ mealCard: 16.8, rest: 0 }, "applePay"), [
    { method: "mealCard", amount: 16.8 },
  ]);
  assert.deepEqual(listPayments({ mealCard: 25, rest: 17 }, "applePay"), [
    { method: "mealCard", amount: 25 },
    { method: "applePay", amount: 17 },
  ]);
  assert.deepEqual(listPayments({ mealCard: 0, rest: 42 }, "card"), [
    { method: "card", amount: 42 },
  ]);
});

test("a card stays valid until the end of its expiry month", () => {
  assert.equal(isExpiryValid("12/26", now), true);
  assert.equal(isExpiryValid("11/26", now), false);
  assert.equal(isExpiryValid("01/27", now), true);
});

test("a malformed or impossible expiry date is refused", () => {
  for (const expiry of ["", "12", "13/30", "00/30", "1/30"]) {
    assert.equal(isExpiryValid(expiry, now), false, expiry);
  }
});

test("a card needs every field to be valid", () => {
  assert.equal(isCardValid(card, now), true);
  assert.equal(isCardValid({ ...card, name: "  " }, now), false);
  assert.equal(isCardValid({ ...card, number: "4242 4242" }, now), false);
  assert.equal(isCardValid({ ...card, expiry: "01/20" }, now), false);
  assert.equal(isCardValid({ ...card, cvv: "12" }, now), false);
});
