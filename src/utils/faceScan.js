// How long a face must stay visible, and how long to look for one, in milliseconds.
export const HOLD_MS = 1000;
export const TIMEOUT_MS = 10000;

export function startScan(now) {
  return { startedAt: now, seenSince: null, result: "scanning" };
}

// Call once per camera image. The result is "scanning", "found" or "noFace".
export function updateScan(scan, hasFace, now) {
  const seenSince = hasFace ? scan.seenSince ?? now : null;
  let result = "scanning";
  if (seenSince !== null && now - seenSince >= HOLD_MS) result = "found";
  else if (now - scan.startedAt >= TIMEOUT_MS) result = "noFace";
  return { ...scan, seenSince, result };
}

// Title and help text shown when Face ID fails.
export const SCAN_FAILURES = {
  noFace: { title: "Face Not Recognized", help: "Look at the camera, in a bright place." },
  blocked: { title: "Face ID Unavailable", help: "Camera access is blocked. Allow it in your browser settings." },
  noCamera: { title: "Face ID Unavailable", help: "No camera found." },
  busy: { title: "Face ID Unavailable", help: "Your camera is being used by another app." },
  unavailable: { title: "Face ID Unavailable", help: "Face ID is not available right now." },
};

// Turns a browser camera error into one of the failures above.
export function failureReason(error) {
  switch (error?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "blocked";
    case "NotFoundError":
    case "OverconstrainedError":
      return "noCamera";
    case "NotReadableError":
      return "busy";
    default:
      return "unavailable";
  }
}
