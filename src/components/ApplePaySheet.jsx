import { useState, useEffect, useEffectEvent } from "react";
import ApplePayLogo from "./ApplePayLogo";

// How long each phase of the simulation lasts, in milliseconds.
const PHASE_DURATION = { scanning: 1800, processing: 1200, done: 1100 };

const STATUS = {
  ready: "Face ID",
  scanning: "Scanning…",
  processing: "Processing",
  done: "Done",
  failed: "Face Not Recognized",
};

// Add ?faceid=fail to the URL to make the first scan fail.
function shouldFirstScanFail() {
  return new URLSearchParams(window.location.search).get("faceid") === "fail";
}

function FaceIdGlyph() {
  return (
    <svg className="faceid-glyph" viewBox="0 0 80 80" aria-hidden="true">
      <g className="faceid-corners">
        <path d="M4 24V14A10 10 0 0 1 14 4H24" />
        <path d="M56 4H66A10 10 0 0 1 76 14V24" />
        <path d="M76 56V66A10 10 0 0 1 66 76H56" />
        <path d="M24 76H14A10 10 0 0 1 4 66V56" />
      </g>
      <g className="faceid-face">
        <path d="M25 29V36" />
        <path d="M55 29V36" />
        <path d="M41 29V43Q41 46 38 46H36" />
        <path d="M27 55Q40 66 53 55" />
      </g>
    </svg>
  );
}

function ResultGlyph({ done }) {
  return (
    <svg className={`faceid-result ${done ? "faceid-result--done" : ""}`} viewBox="0 0 80 80" aria-hidden="true">
      <circle className="faceid-ring" cx="40" cy="40" r="35" pathLength="100" />
      {done && <path className="faceid-check" d="M25 41L36 52L56 30" pathLength="100" />}
    </svg>
  );
}

export default function ApplePaySheet({ amount, onCancel, onPaid }) {
  const [phase, setPhase] = useState("ready");
  const [attempts, setAttempts] = useState(0);

  const canCancel = phase === "ready" || phase === "scanning" || phase === "failed";

  const onPhaseEnd = useEffectEvent(() => {
    if (phase === "scanning") {
      setPhase(attempts === 1 && shouldFirstScanFail() ? "failed" : "processing");
    } else if (phase === "processing") {
      setPhase("done");
    } else if (phase === "done") {
      onPaid();
    }
  });

  useEffect(() => {
    const duration = PHASE_DURATION[phase];
    if (!duration) return;
    const timer = setTimeout(() => onPhaseEnd(), duration);
    return () => clearTimeout(timer);
  }, [phase]);

  const onEscape = useEffectEvent(() => {
    if (canCancel) onCancel();
  });

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === "Escape") onEscape(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function startScan() {
    setAttempts((n) => n + 1);
    setPhase("scanning");
  }

  return (
    <div className="apple-sheet-overlay">
      <div className="apple-sheet" role="dialog" aria-modal="true" aria-label="Apple Pay">
        <div className="apple-sheet-header">
          <ApplePayLogo />
          {canCancel && (
            <button type="button" className="apple-sheet-cancel" onClick={onCancel}>Cancel</button>
          )}
        </div>

        <div className="apple-sheet-card">
          <span className="apple-sheet-card-art" aria-hidden="true" />
          <span className="method-text">
            <span className="method-label">Demo Card</span>
            <span className="method-hint">•••• 4242</span>
          </span>
        </div>

        <div className="apple-sheet-total">
          <span>Pay roofood</span>
          <strong>€{amount.toFixed(2)}</strong>
        </div>

        <div className={`apple-sheet-auth apple-sheet-auth--${phase}`}>
          {phase === "processing" || phase === "done"
            ? <ResultGlyph done={phase === "done"} />
            : <FaceIdGlyph />}
          <p className="apple-sheet-status" role="status">{STATUS[phase]}</p>
        </div>

        {phase === "ready" && (
          <button type="button" className="apple-pay-btn apple-pay-btn--full" autoFocus onClick={startScan}>
            Confirm with Face ID
          </button>
        )}
        {phase === "failed" && (
          <div className="apple-sheet-actions">
            <button type="button" className="apple-pay-btn apple-pay-btn--full" autoFocus onClick={startScan}>
              Try Again
            </button>
            <button type="button" className="apple-sheet-link" onClick={onCancel}>Use another method</button>
          </div>
        )}
      </div>
    </div>
  );
}
