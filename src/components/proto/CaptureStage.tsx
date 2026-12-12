"use client";

// Headless render target for the prototype film. scripts/render-proto.mjs calls
// window.__frame(shotId | sceneId, t) and reads the canvas back as a JPEG.
import dynamic from "next/dynamic";

const CaptureCanvas = dynamic(() => import("./CaptureCanvas"), { ssr: false });

export function CaptureStage() {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000" }}>
      <CaptureCanvas />
    </div>
  );
}
