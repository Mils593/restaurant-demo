import { isExpiryValid } from "./payment.js";

// Fake cards. A website cannot read the real Apple Wallet.
export const WALLET_CARDS = [
  { id: "visa-4242", name: "Visa", last4: "4242", expiry: "12/35" },
  { id: "mastercard-4444", name: "Mastercard", last4: "4444", expiry: "08/34" },
  { id: "visa-1881", name: "Visa", last4: "1881", expiry: "01/25" },
];

export function cardLabel(card) {
  return `${card.name} •••• ${card.last4}`;
}

export function cardStatus(card, declinedIds, now = new Date()) {
  if (!isExpiryValid(card.expiry, now)) return "expired";
  if (declinedIds.includes(card.id)) return "declined";
  return "usable";
}

// The card the customer picked, or the first usable one.
// Returns undefined when no card can be used.
export function selectedCard(cards, pickedId, declinedIds, now = new Date()) {
  const usable = cards.filter((card) => cardStatus(card, declinedIds, now) === "usable");
  return usable.find((card) => card.id === pickedId) ?? usable[0];
}
