import { isCardValid, isExpiryValid } from "../utils/payment";

export default function CardForm({ title, note, card, onChange, submitLabel, onSubmit, onBack }) {
  function handleNumberChange(e) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    onChange({ ...card, number: digits.replace(/(.{4})/g, "$1 ").trim() });
  }

  function handleExpiryChange(e) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    onChange({ ...card, expiry: raw.length > 2 ? raw.slice(0, 2) + "/" + raw.slice(2) : raw });
  }

  const expiryError = card.expiry.length === 5 && !isExpiryValid(card.expiry);

  return (
    <div className="modal-step">
      <h2 className="modal-title">{title}</h2>
      {note && <p className="payment-note">{note}</p>}
      <div className="card-form">
        <label className="card-label">
          Name on card
          <input
            className="card-input"
            type="text"
            placeholder="Jane Smith"
            value={card.name}
            onChange={(e) => onChange({ ...card, name: e.target.value })}
          />
        </label>
        <label className="card-label">
          Card number
          <input
            className="card-input"
            type="text"
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            value={card.number}
            onChange={handleNumberChange}
          />
        </label>
        <div className="card-row">
          <label className="card-label">
            Expiry
            <input
              className="card-input"
              type="text"
              inputMode="numeric"
              placeholder="MM/YY"
              aria-invalid={expiryError}
              value={card.expiry}
              onChange={handleExpiryChange}
            />
          </label>
          <label className="card-label">
            CVV
            <input
              className="card-input"
              type="text"
              inputMode="numeric"
              placeholder="123"
              maxLength={4}
              value={card.cvv}
              onChange={(e) => onChange({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            />
          </label>
        </div>
        {expiryError && (
          <p className="card-error" role="alert">This card has expired or its expiry date is not valid.</p>
        )}
      </div>
      <div className="modal-actions">
        <button className="modal-btn-secondary" onClick={onBack}>Back</button>
        <button className="modal-btn-primary" disabled={!isCardValid(card)} onClick={onSubmit}>
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
