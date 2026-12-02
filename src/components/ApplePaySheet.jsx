import { useState, useEffect, useEffectEvent } from "react";
import ApplePayLogo from "./ApplePayLogo";
import WalletCards from "./WalletCards";
import FaceCamera from "./FaceCamera";
import { cardLabel } from "../utils/wallet";
import { SCAN_FAILURES } from "../utils/faceScan";

// How long each simulated phase lasts, in milliseconds. The scan lasts as long as the camera needs.
const PHASE_DURATION = { processing: 1200, done: 1100 };

const STATUS = {
  ready: "Face ID",
  processing: "Processing",
  done: "Done",
  declined: "Card Declined",
};

// Phases where nothing is running: the customer can change card.
const IDLE_PHASES = ["ready", "failed", "declined"];

// Phases that come after the face scan.
const RESULT_PHASES = ["processing", "done", "declined"];

// For tests: ?faceid=fail makes the first scan fail,
// and ?card=declined makes the bank refuse the first payment.
function hasUrlFlag(name, value) {
  return new URLSearchParams(window.location.search).get(name) === value;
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

function ResultGlyph({ phase }) {
  return (
    <svg className={`faceid-result faceid-result--${phase}`} viewBox="0 0 80 80" aria-hidden="true">
      <circle className="faceid-ring" cx="40" cy="40" r="35" pathLength="100" />
      {phase === "done" && <path className="faceid-check" d="M25 41L36 52L56 30" pathLength="100" />}
      {phase === "declined" && <path className="faceid-cross" d="M29 29L51 51M51 29L29 51" />}
    </svg>
  );
}

export default function ApplePaySheet({ amount, card, declinedIds, onPickCard, onDeclined, onCancel, onPaid }) {
  const [phase, setPhase] = useState("ready");
  const [attempts, setAttempts] = useState(0);
  const [showWallet, setShowWallet] = useState(false);
  const [triedCard, setTriedCard] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [failure, setFailure] = useState(null);

  const isIdle = IDLE_PHASES.includes(phase);
  const canCancel = isIdle || phase === "scanning";
  // After a refusal, keep showing the refused card until the customer picks another one.
  const shownCard = phase === "declined" ? triedCard : card;

  const onPhaseEnd = useEffectEvent(() => {
    if (phase === "processing") {
      if (declinedIds.length === 0 && hasUrlFlag("card", "declined")) {
        onDeclined(card.id);
        setPhase("declined");
      } else {
        setPhase("done");
      }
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
    if (showWallet) setShowWallet(false);
    else if (canCancel) onCancel();
  });

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === "Escape") onEscape(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function startScan() {
    setAttempts((n) => n + 1);
    setTriedCard(card);
    setIsCameraReady(false);
    setPhase("scanning");
  }

  function failScan(reason) {
    setFailure(reason);
    setPhase("failed");
  }

  function acceptFace() {
    if (attempts === 1 && hasUrlFlag("faceid", "fail")) failScan("noFace");
    else setPhase("processing");
  }

  function statusText() {
    if (phase === "scanning") return isCameraReady ? "Looking for your face…" : "Starting camera…";
    if (phase === "failed") return SCAN_FAILURES[failure].title;
    return STATUS[phase];
  }

  function pickCard(id) {
    onPickCard(id);
    setShowWallet(false);
    setPhase("ready");
  }

  if (showWallet) {
    return (
      <div className="apple-sheet-overlay">
        <div className="apple-sheet" role="dialog" aria-modal="true" aria-label="Wallet">
          <WalletCards
            currentId={shownCard?.id}
            declinedIds={declinedIds}
            onPick={pickCard}
            onBack={() => setShowWallet(false)}
          />
        </div>
      </div>
    );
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

        <button
          type="button"
          className="apple-sheet-card"
          disabled={!isIdle}
          onClick={() => setShowWallet(true)}
        >
          {shownCard && <span className={`apple-sheet-card-art card-art--${shownCard.id}`} aria-hidden="true" />}
          <span className="method-text">
            <span className="method-label">{shownCard ? cardLabel(shownCard) : "No card available"}</span>
            {isIdle && <span className="method-hint">{shownCard ? "Change card" : "See your cards"}</span>}
          </span>
          {isIdle && <span className="apple-sheet-chevron" aria-hidden="true">›</span>}
        </button>

        <div className="apple-sheet-total">
          <span>Pay roofood</span>
          <strong>€{amount.toFixed(2)}</strong>
        </div>

        <div className={`apple-sheet-auth apple-sheet-auth--${phase}`}>
          {phase === "scanning" && (
            <FaceCamera onReady={() => setIsCameraReady(true)} onFound={acceptFace} onFailed={failScan} />
          )}
          {RESULT_PHASES.includes(phase) && <ResultGlyph phase={phase} />}
          {(phase === "ready" || phase === "failed") && <FaceIdGlyph />}
          <p className="apple-sheet-status" role="status">{statusText()}</p>
          {phase === "ready" && card && (
            <p className="apple-sheet-help">Your camera checks for a face. Nothing is recorded or sent.</p>
          )}
          {phase === "failed" && <p className="apple-sheet-help">{SCAN_FAILURES[failure].help}</p>}
          {(phase === "failed" || phase === "declined") && (
            <p className="apple-sheet-help">You have not been charged.</p>
          )}
        </div>

        {phase === "ready" && (
          <div className="apple-sheet-actions">
            <button
              type="button"
              className="apple-pay-btn apple-pay-btn--full"
              autoFocus
              disabled={!card}
              onClick={startScan}
            >
              Confirm with Face ID
            </button>
            {!card && (
              <button type="button" className="apple-sheet-link" onClick={onCancel}>Use another method</button>
            )}
          </div>
        )}
        {phase === "declined" && (
          <div className="apple-sheet-actions">
            {card && (
              <button
                type="button"
                className="apple-pay-btn apple-pay-btn--full"
                autoFocus
                onClick={() => setShowWallet(true)}
              >
                Choose another card
              </button>
            )}
            <button type="button" className="apple-sheet-link" onClick={onCancel}>Use another method</button>
          </div>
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
