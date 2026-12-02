// Version 0.10.35 is pinned on purpose: newer versions (seen in 1.2.3) send usage data to Google.
// These files are served by our own site, so no image and no data leaves the browser.
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import modelAssetPath from "../assets/models/blaze_face_short_range.tflite?url";

const LOAD_TIMEOUT_MS = 30000;

let detectorPromise = null;

async function createDetector() {
  const { FaceDetector } = await import("@mediapipe/tasks-vision");
  return FaceDetector.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath, delegate: "CPU" },
      runningMode: "VIDEO",
      minDetectionConfidence: 0.6,
    }
  );
}

// Loaded on the first scan only, then reused. A failed load can be tried again.
export function loadFaceDetector() {
  detectorPromise ??= createDetector().catch((error) => {
    detectorPromise = null;
    throw error;
  });
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Face detector took too long to load")), LOAD_TIMEOUT_MS);
  });
  return Promise.race([detectorPromise, timeout]).finally(() => clearTimeout(timer));
}

export function hasFace(detector, video, now) {
  return detector.detectForVideo(video, now).detections.length > 0;
}
