import { useRef, useEffect, useEffectEvent } from "react";
import { loadFaceDetector, hasFace } from "../utils/faceDetector";
import { startScan, updateScan, failureReason } from "../utils/faceScan";

const SCAN_INTERVAL_MS = 100;

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("This page cannot use the camera");
  return navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
}

// Opens the camera, looks for a face, then closes the camera.
// Calls onFound or onFailed(reason) once.
export default function FaceCamera({ onReady, onFound, onFailed }) {
  const videoRef = useRef(null);

  const ready = useEffectEvent(() => onReady());
  const found = useEffectEvent(() => onFound());
  const failed = useEffectEvent((reason) => onFailed(reason));

  useEffect(() => {
    const video = videoRef.current;
    let stream = null;
    let timer = null;
    let isOver = false;

    function closeCamera() {
      isOver = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
    }

    function finish(reason) {
      if (isOver) return;
      closeCamera();
      if (reason === "found") found();
      else failed(reason);
    }

    async function run() {
      try {
        const opened = await openCamera();
        // The customer may have cancelled while the browser was asking for permission.
        if (isOver) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        stream.getVideoTracks()[0].addEventListener("ended", () => finish("noCamera"));
        video.srcObject = stream;
        await video.play();
        const detector = await loadFaceDetector();
        if (isOver) return;
        ready();

        let scan = startScan(performance.now());
        const look = () => {
          if (isOver) return;
          try {
            const now = performance.now();
            scan = updateScan(scan, hasFace(detector, video, now), now);
          } catch {
            finish("unavailable");
            return;
          }
          if (scan.result === "scanning") timer = setTimeout(look, SCAN_INTERVAL_MS);
          else finish(scan.result);
        };
        look();
      } catch (error) {
        finish(failureReason(error));
      }
    }

    // Started on the next tick so that React's double run in development opens the camera once.
    timer = setTimeout(run, 0);
    return closeCamera;
  }, []);

  return (
    <div className="face-camera">
      <video ref={videoRef} className="face-camera-video" muted playsInline aria-label="Your camera" />
    </div>
  );
}
