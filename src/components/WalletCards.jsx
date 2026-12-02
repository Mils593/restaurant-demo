import { WALLET_CARDS, cardLabel, cardStatus } from "../utils/wallet";

const STATUS_LABELS = { expired: "Expired", declined: "Declined" };

export default function WalletCards({ currentId, declinedIds, onPick, onBack }) {
  return (
    <>
      <div className="apple-sheet-header">
        <h2 className="wallet-title">Wallet</h2>
        <button type="button" className="apple-sheet-cancel" autoFocus onClick={onBack}>Back</button>
      </div>
      <ul className="wallet-list">
        {WALLET_CARDS.map((card) => {
          const status = cardStatus(card, declinedIds);
          const isCurrent = card.id === currentId;
          return (
            <li key={card.id}>
              <button
                type="button"
                className="apple-sheet-card"
                disabled={status !== "usable"}
                aria-current={isCurrent ? "true" : undefined}
                onClick={() => onPick(card.id)}
              >
                <span className={`apple-sheet-card-art card-art--${card.id}`} aria-hidden="true" />
                <span className="method-text">
                  <span className="method-label">{cardLabel(card)}</span>
                  {STATUS_LABELS[status] && <span className="wallet-status">{STATUS_LABELS[status]}</span>}
                </span>
                {isCurrent && <span className="wallet-check" aria-hidden="true">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
