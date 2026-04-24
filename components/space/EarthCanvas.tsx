"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import EarthScene from "./EarthScene";

type EarthCanvasProps = {
  progress: number;
};

export default function EarthCanvas({ progress }: EarthCanvasProps) {
  return (
    <Canvas
      className="h-full w-full"
      camera={{ position: [-0.25, 0.1, 8.45], fov: 38, near: 0.01, far: 260 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <Suspense fallback={null}>
        <EarthScene progress={progress} />
      </Suspense>
    </Canvas>
  );
}
