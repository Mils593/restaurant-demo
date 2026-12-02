import { useState, useEffect } from "react";
import { deliveryInfo } from "../data";
import { TRACKING_STAGES, currentStageIndex } from "../utils/orderTracking";

function formatArrival(placedAt, minutes) {
  return new Date(placedAt + minutes * 60_000).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrderTracking({ order, onBackToMenu }) {
  const [now, setNow] = useState(() => Date.now());

  const current = currentStageIndex(order.placedAt, now);
  const isDelivered = current === TRACKING_STAGES.length - 1;

  useEffect(() => {
    if (isDelivered) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [isDelivered]);

  return (
    <section className="tracking">
      <div className="tracking-card">
        <p className="tracking-order">Order {order.number}</p>
        <h2 className="tracking-title" role="status">{TRACKING_STAGES[current].label}</h2>
        <p className="tracking-eta">
          {isDelivered
            ? "Enjoy your meal!"
            : `Estimated arrival ${formatArrival(order.placedAt, deliveryInfo.etaMin)}–${formatArrival(order.placedAt, deliveryInfo.etaMax)}`}
        </p>

        <ol className="tracking-stages">
          {TRACKING_STAGES.map((stage, i) => {
            const state = i < current || isDelivered ? "done" : i === current ? "current" : "next";
            return (
              <li
                key={stage.id}
                className={`tracking-stage tracking-stage--${state}`}
                aria-current={i === current ? "step" : undefined}
              >
                <span className="tracking-dot" aria-hidden="true">{stage.emoji}</span>
                <span className="tracking-label">{stage.label}</span>
              </li>
            );
          })}
        </ol>

        <ul className="modal-item-list">
          {order.items.map((item) => (
            <li key={item.id} className="modal-item-row">
              <span className="modal-item-emoji">{item.emoji}</span>
              <span className="modal-item-name">{item.name}</span>
              <span className="modal-item-qty">x{item.quantity}</span>
            </li>
          ))}
        </ul>

        <div className="modal-totals">
          <div className="modal-totals-row modal-totals-total">
            <span>Total paid</span><span>€{order.total.toFixed(2)}</span>
          </div>
        </div>

        <button className="modal-btn-secondary modal-btn-full" onClick={onBackToMenu}>Back to Menu</button>
        <p className="tracking-demo">Demo: the delivery is sped up.</p>
      </div>
    </section>
  );
}
