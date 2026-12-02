import { useState, useEffect, useEffectEvent } from "react";
import PaymentMethods from "./PaymentMethods";
import CardForm from "./CardForm";
import ApplePaySheet from "./ApplePaySheet";
import { cartSubtotal } from "../utils/cartQuantity";
import { splitPayment, listPayments } from "../utils/payment";
import { WALLET_CARDS, cardLabel, selectedCard } from "../utils/wallet";

const EMPTY_CARD = { name: "", number: "", expiry: "", cvv: "" };

const METHOD_LABELS = {
  mealCard: "Ticket Resto card",
  card: "Bank card",
  applePay: "Apple Pay",
};

function generateOrderNumber() {
  return "DL-" + Math.floor(10000 + Math.random() * 90000);
}

function formatOrderTime(placedAt) {
  return new Date(placedAt).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PaymentModal({ cart, onClose, onPaid, onTrackOrder }) {
  const subtotal = cartSubtotal(cart);
  const tax = subtotal * 0.2;
  const total = subtotal + tax;

  const [step, setStep] = useState("summary");
  const [useMealCard, setUseMealCard] = useState(false);
  const [restMethod, setRestMethod] = useState("applePay");
  const [mealCard, setMealCard] = useState(EMPTY_CARD);
  const [bankCard, setBankCard] = useState(EMPTY_CARD);
  // Kept here so they survive closing and reopening the Apple Pay sheet.
  const [pickedCardId, setPickedCardId] = useState(null);
  const [declinedCardIds, setDeclinedCardIds] = useState([]);
  // The paid order. The cart is emptied after payment, so the receipt reads from here.
  const [order, setOrder] = useState(null);

  const split = splitPayment(total, useMealCard);
  const walletCard = selectedCard(WALLET_CARDS, pickedCardId, declinedCardIds);
  const isApplePayOpen = step === "applePay";

  function completePayment() {
    const paidOrder = {
      number: generateOrderNumber(),
      placedAt: Date.now(),
      items: cart,
      total,
      payments: listPayments(
        split,
        restMethod,
        restMethod === "applePay" && walletCard ? cardLabel(walletCard) : undefined
      ),
    };
    setOrder(paidOrder);
    setStep("success");
    onPaid(paidOrder);
  }

  const onProcessed = useEffectEvent(completePayment);

  useEffect(() => {
    if (step !== "processing") return;
    const timer = setTimeout(() => onProcessed(), 2000);
    return () => clearTimeout(timer);
  }, [step]);

  function payRest() {
    if (split.rest === 0) setStep("processing");
    else setStep(restMethod);
  }

  function handleOverlayClick() {
    if (step !== "processing") onClose();
  }

  return (
    <>
      <div className="modal-overlay" inert={isApplePayOpen} onClick={handleOverlayClick}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>

          {step === "summary" && (
            <div className="modal-step">
              <h2 className="modal-title">Order Summary</h2>
              <ul className="modal-item-list">
                {cart.map((item, i) => (
                  <li key={i} className="modal-item-row">
                    <span className="modal-item-emoji">{item.emoji}</span>
                    <span className="modal-item-name">{item.name}</span>
                    <span className="modal-item-qty">x{item.quantity}</span>
                    <span className="modal-item-price">€{(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="modal-totals">
                <div className="modal-totals-row">
                  <span>Subtotal</span><span>€{subtotal.toFixed(2)}</span>
                </div>
                <div className="modal-totals-row">
                  <span>Tax (20%)</span><span>€{tax.toFixed(2)}</span>
                </div>
                <div className="modal-totals-row modal-totals-total">
                  <span>Total</span><span>€{total.toFixed(2)}</span>
                </div>
              </div>
              <div className="modal-actions">
                <button className="modal-btn-secondary" onClick={onClose}>Cancel</button>
                <button className="modal-btn-primary" onClick={() => setStep("method")}>
                  Proceed to Payment
                </button>
              </div>
            </div>
          )}

          {(step === "method" || isApplePayOpen) && (
            <PaymentMethods
              total={total}
              split={split}
              useMealCard={useMealCard}
              restMethod={restMethod}
              onMealCardChange={setUseMealCard}
              onRestMethodChange={setRestMethod}
              onContinue={() => (useMealCard ? setStep("mealCard") : payRest())}
              onBack={() => setStep("summary")}
            />
          )}

          {step === "mealCard" && (
            <CardForm
              key="mealCard"
              title="Ticket Resto Card"
              note={
                split.rest > 0
                  ? `€${split.mealCard.toFixed(2)} on this card, then €${split.rest.toFixed(2)} with ${METHOD_LABELS[restMethod]}.`
                  : "This card pays for the whole order."
              }
              card={mealCard}
              onChange={setMealCard}
              submitLabel={split.rest > 0 ? "Continue" : `Pay €${split.mealCard.toFixed(2)}`}
              onSubmit={payRest}
              onBack={() => setStep("method")}
            />
          )}

          {step === "card" && (
            <CardForm
              key="card"
              title="Payment Details"
              note={
                split.mealCard > 0
                  ? `€${split.mealCard.toFixed(2)} with your Ticket Resto card, and €${split.rest.toFixed(2)} on this card.`
                  : undefined
              }
              card={bankCard}
              onChange={setBankCard}
              submitLabel={`Pay €${total.toFixed(2)}`}
              onSubmit={() => setStep("processing")}
              onBack={() => setStep(useMealCard ? "mealCard" : "method")}
            />
          )}

          {step === "processing" && (
            <div className="modal-step modal-step-centered">
              <div className="spinner" />
              <p className="processing-title">Processing your payment…</p>
              <p className="processing-subtitle">Please do not close this window.</p>
            </div>
          )}

          {step === "success" && (
            <div className="modal-step modal-step-centered">
              <div className="success-icon">✓</div>
              <h2 className="success-title">Payment Successful!</h2>
              <p className="success-meta">Order {order.number} · {formatOrderTime(order.placedAt)}</p>
              <ul className="modal-item-list modal-item-list--receipt">
                {order.items.map((item, i) => (
                  <li key={i} className="modal-item-row">
                    <span className="modal-item-emoji">{item.emoji}</span>
                    <span className="modal-item-name">{item.name}</span>
                    <span className="modal-item-qty">x{item.quantity}</span>
                    <span className="modal-item-price">€{(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="modal-totals">
                {order.payments.map(({ method, amount, detail }) => (
                  <div key={method} className="modal-totals-row">
                    <span>{METHOD_LABELS[method]}{detail && ` (${detail})`}</span><span>€{amount.toFixed(2)}</span>
                  </div>
                ))}
                <div className="modal-totals-row modal-totals-total">
                  <span>Total paid</span><span>€{order.total.toFixed(2)}</span>
                </div>
              </div>
              <button className="modal-btn-primary modal-btn-full" onClick={onTrackOrder}>
                Track My Order
              </button>
            </div>
          )}

        </div>
      </div>

      {isApplePayOpen && (
        <ApplePaySheet
          amount={split.rest}
          card={walletCard}
          declinedIds={declinedCardIds}
          onPickCard={setPickedCardId}
          onDeclined={(id) => setDeclinedCardIds((ids) => [...ids, id])}
          onCancel={() => setStep("method")}
          onPaid={completePayment}
        />
      )}
    </>
  );
}
