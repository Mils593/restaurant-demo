// Most a Ticket Resto card can pay on one order, in euros.
export const MEAL_CARD_LIMIT = 25;

// Splits the total between the Ticket Resto card and the other payment method.
// Works in cents so the two parts always add up to the total.
export function splitPayment(total, useMealCard) {
  const totalCents = Math.round(total * 100);
  const mealCardCents = useMealCard ? Math.min(totalCents, MEAL_CARD_LIMIT * 100) : 0;
  return { mealCard: mealCardCents / 100, rest: (totalCents - mealCardCents) / 100 };
}

// Lists what was paid with each method, for the receipt.
// restDetail is optional: it tells which Wallet card was used.
export function listPayments({ mealCard, rest }, restMethod, restDetail) {
  const payments = [];
  if (mealCard > 0) payments.push({ method: "mealCard", amount: mealCard });
  if (rest > 0) {
    payments.push({ method: restMethod, amount: rest, ...(restDetail && { detail: restDetail }) });
  }
  return payments;
}

// A card is valid until the end of its expiry month.
export function isExpiryValid(expiry, now = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  return now < new Date(year, month, 1);
}

export function isCardValid(card, now = new Date()) {
  return (
    card.name.trim() !== "" &&
    card.number.replace(/\s/g, "").length === 16 &&
    isExpiryValid(card.expiry, now) &&
    card.cvv.length >= 3
  );
}
