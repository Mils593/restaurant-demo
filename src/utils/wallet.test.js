import { test } from "node:test";
import assert from "node:assert/strict";
import { WALLET_CARDS, cardLabel, cardStatus, selectedCard } from "./wallet.js";
import { listPayments } from "./payment.js";

const now = new Date(2026, 11, 2); // 2 December 2026
const [visa, mastercard, expired] = WALLET_CARDS;
const select = (pickedId, declinedIds = []) => selectedCard(WALLET_CARDS, pickedId, declinedIds, now);

test("the first usable card is selected by default", () => {
  assert.equal(select(null), visa);
  assert.equal(selectedCard([expired, mastercard], null, [], now), mastercard);
});

test("the customer's choice replaces the default card", () => {
  assert.equal(select(mastercard.id), mastercard);
});

test("an expired card is never selected", () => {
  assert.equal(cardStatus(expired, [], now), "expired");
  assert.equal(select(expired.id), visa);
});

test("a declined card is replaced by another usable card", () => {
  assert.equal(cardStatus(visa, [visa.id], now), "declined");
  assert.equal(select(visa.id, [visa.id]), mastercard);
});

test("no card is selected when none can be used", () => {
  assert.equal(select(visa.id, [visa.id, mastercard.id]), undefined);
  assert.equal(selectedCard([], null, [], now), undefined);
});

test("the receipt shows which Wallet card paid, and only for Apple Pay", () => {
  assert.equal(cardLabel(visa), "Visa •••• 4242");
  assert.deepEqual(listPayments({ mealCard: 25, rest: 17 }, "applePay", cardLabel(visa)), [
    { method: "mealCard", amount: 25 },
    { method: "applePay", amount: 17, detail: "Visa •••• 4242" },
  ]);
});
