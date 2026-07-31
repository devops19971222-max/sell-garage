"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  PresentationControls,
  useProgress,
} from "@react-three/drei";
import { CarportModel, type CarportVariant } from "./carport-model";
import { ViewerLoader } from "./viewer-loader";
import type { ViewerProgressState } from "./viewer-progress-types";

function ViewerProgressBridge({
  onChange,
}: {
  onChange: (state: ViewerProgressState) => void;
}) {
  const { active, progress, item, loaded, total } = useProgress();

  useEffect(() => {
    onChange({ active, progress, item, loaded, total });
  }, [active, progress, item, loaded, total, onChange]);

  return null;
}

function SceneReadyNotifier({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return null;
}

const VARIANTS: { id: CarportVariant; label: string; structure: string }[] = [
  { id: "Carson", label: "Carson", structure: "T-span" },
  { id: "Vetro", label: "Vetro", structure: "Full-cantilever" },
  { id: "Luise", label: "Luise", structure: "Semi-cantilever" },
];

const IDLE_PROGRESS: ViewerProgressState = {
  active: false,
  progress: 100,
  item: "",
  loaded: 0,
  total: 0,
};

function ArrowButton({
  direction,
  onClick,
  label,
}: {
  direction: "left" | "right";
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface-raised/80 text-paper backdrop-blur transition hover:border-accent/50 hover:bg-surface-hover"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-transform group-hover:scale-110"
        aria-hidden="true"
      >
        {direction === "left" ? (
          <polyline points="15 18 9 12 15 6" />
        ) : (
          <polyline points="9 18 15 12 9 6" />
        )}
      </svg>
    </button>
  );
}

export function CarportViewer() {
  const [index, setIndex] = useState(0);
  const [assetProgress, setAssetProgress] = useState<ViewerProgressState>(IDLE_PROGRESS);
  const [variantPending, setVariantPending] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);

  const variant = VARIANTS[index];

  const handleAssetProgress = useCallback((state: ViewerProgressState) => {
    setAssetProgress(state);
    if (!state.active && state.progress >= 100) {
      setBootstrapping(false);
    }
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
    setVariantPending(false);
  }, []);

  useEffect(() => {
    setVariantPending(true);
    setModelReady(false);
  }, [variant.id]);

  const assetsLoading = assetProgress.active || bootstrapping;
  const showLoader = assetsLoading || variantPending || !modelReady;

  const rawProgress = assetProgress.active
    ? assetProgress.progress
    : variantPending
      ? modelReady
        ? 100
        : 55
      : bootstrapping
        ? 8
        : 100;

  const mergedProgress: ViewerProgressState = {
    ...assetProgress,
    active: showLoader,
    progress: showLoader ? Math.min(99, Math.max(5, rawProgress)) : 100,
  };

  const go = (step: number) =>
    setIndex((prev) => (prev + step + VARIANTS.length) % VARIANTS.length);

  return (
    <div className="grid-viewer relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
      <ViewerLoader
        visible={showLoader}
        progress={mergedProgress}
        variantLabel={variant.label}
      />

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [9, 6, 11], fov: 38 }}
        className="!absolute inset-0"
      >
        <ViewerProgressBridge onChange={handleAssetProgress} />

        <color attach="background" args={["#11151c"]} />
        <hemisphereLight intensity={0.45} groundColor="#0c0f14" />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight position={[-6, 5, -4]} intensity={0.4} />

        <Suspense fallback={null}>
          <PresentationControls
            global
            polar={[-0.1, Math.PI / 4]}
            azimuth={[-Math.PI, Math.PI]}
            damping={26}
            speed={1}
          >
            <group key={variant.id} position={[0, -1.6, 0]}>
              <CarportModel variant={variant.id} />
            </group>
          </PresentationControls>

          <SceneReadyNotifier key={variant.id} onReady={handleModelReady} />

          <ContactShadows
            position={[0, -1.6, 0]}
            opacity={0.55}
            scale={26}
            blur={2.4}
            far={10}
            color="#000000"
          />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={9}
          maxDistance={22}
          maxPolarAngle={Math.PI / 2.05}
          autoRotate
          autoRotateSpeed={0.6}
        />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
        style={{
          background:
            "radial-gradient(ellipse 45% 80% at 50% 100%, rgba(224,107,46,0.20), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
        <span className={`status-badge ${showLoader ? "is-pending" : "is-success"}`}>
          {showLoader ? "Loading preview" : "Live 3D preview"}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4">
        <ArrowButton direction="left" label="Previous model" onClick={() => go(-1)} />
        <ArrowButton direction="right" label="Next model" onClick={() => go(1)} />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4">
        <div>
          <p className="text-lg font-semibold leading-tight text-paper">{variant.label}</p>
          <p className="font-mono text-xs text-muted">{variant.structure}</p>
        </div>
        <div className="flex items-center gap-2">
          {VARIANTS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              aria-label={`Show ${v.label}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-accent" : "w-2 bg-line-strong hover:bg-paper-dk"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CarportViewer;
