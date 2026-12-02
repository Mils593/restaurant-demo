import ApplePayLogo from "./ApplePayLogo";
import { MEAL_CARD_LIMIT } from "../utils/payment";

const REST_METHODS = [
  { id: "applePay", icon: <ApplePayLogo />, label: "Apple Pay", hint: "Confirm with Face ID" },
  { id: "card", icon: "💳", label: "Bank card", hint: "Visa, Mastercard, CB" },
];

export default function PaymentMethods({
  total, split, useMealCard, restMethod, onMealCardChange, onRestMethodChange, onContinue, onBack,
}) {
  const payNowWithApplePay = !useMealCard && restMethod === "applePay";

  return (
    <div className="modal-step">
      <h2 className="modal-title">Payment Method</h2>

      <label className={`method-option ${useMealCard ? "method-option--selected" : ""}`}>
        <input
          type="checkbox"
          checked={useMealCard}
          onChange={(e) => onMealCardChange(e.target.checked)}
        />
        <span className="method-icon" aria-hidden="true">🍽️</span>
        <span className="method-text">
          <span className="method-label">Ticket Resto card</span>
          <span className="method-hint">Pays up to €{MEAL_CARD_LIMIT.toFixed(2)} per order</span>
        </span>
        {split.mealCard > 0 && <span className="method-amount">€{split.mealCard.toFixed(2)}</span>}
      </label>

      {split.rest > 0 ? (
        <fieldset className="method-group">
          <legend>{useMealCard ? "Pay the rest with" : "Pay with"}</legend>
          {REST_METHODS.map(({ id, icon, label, hint }) => (
            <label key={id} className={`method-option ${restMethod === id ? "method-option--selected" : ""}`}>
              <input
                type="radio"
                name="restMethod"
                checked={restMethod === id}
                onChange={() => onRestMethodChange(id)}
              />
              <span className="method-icon" aria-hidden="true">{icon}</span>
              <span className="method-text">
                <span className="method-label">{label}</span>
                <span className="method-hint">{hint}</span>
              </span>
              {restMethod === id && <span className="method-amount">€{split.rest.toFixed(2)}</span>}
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="payment-note">Your Ticket Resto card pays for the whole order.</p>
      )}

      <div className="modal-totals">
        <div className="modal-totals-row modal-totals-total">
          <span>Total</span><span>€{total.toFixed(2)}</span>
        </div>
      </div>

      <div className="modal-actions">
        <button className="modal-btn-secondary" onClick={onBack}>Back</button>
        {payNowWithApplePay ? (
          <button className="apple-pay-btn" onClick={onContinue}>Pay with <ApplePayLogo /></button>
        ) : (
          <button className="modal-btn-primary" onClick={onContinue}>Continue</button>
        )}
      </div>
    </div>
  );
}
