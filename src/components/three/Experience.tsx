'use client';

/**
 * The R3F <Canvas> and everything inside it.
 *
 * Loaded with next/dynamic (ssr: false) from SceneStage, so three.js never
 * touches the server bundle or the critical path before first paint.
 */

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { CAMERA_KEYS, SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { useExperience } from '@/store/useExperience';
import { Classic350 } from './Classic350';
import { CameraRig } from './CameraRig';
import { FreeLookControls } from './FreeLookControls';
import { PostEffects } from './PostEffects';
import { ShowroomFloor } from './ShowroomFloor';
import { StudioBackdrop } from './StudioBackdrop';
import { StudioLighting } from './StudioLighting';

/** 0 = high, 1 = medium (mobile default), 2 = low. */
function initialTier(): number {
  if (typeof window === 'undefined') return 0;
  const narrow = window.matchMedia('(max-width: 767px)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return narrow || coarse || fewCores ? 1 : 0;
}

/** Tells the preloader that every Suspense resource inside the scene resolved. */
function SceneReady() {
  useEffect(() => {
    useExperience.getState().setSceneLoaded();
  }, []);
  return null;
}

/** Adaptive quality: drops a tier when FPS falls, recovers one tier at a time. */
function QualityGovernor({
  minTier,
  onTier,
}: {
  minTier: number;
  onTier: (updater: (tier: number) => number) => void;
}) {
  const declined = useRef(false);
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => {
        declined.current = true;
        onTier((tier) => Math.min(2, tier + 1));
      }}
      onIncline={() => {
        if (!declined.current) return;
        declined.current = false;
        onTier((tier) => Math.max(minTier, tier - 1));
      }}
      onFallback={() => onTier(() => 2)}
    />
  );
}

export interface ExperienceProps {
  /** Called if the WebGL context is lost after a successful start. */
  onContextLost?: () => void;
}

export default function Experience({ onContextLost }: ExperienceProps) {
  const reducedMotion = usePrefersReducedMotion();
  const activeSection = useExperience((state) => state.activeSection);

  // The canvas only renders while a 3D section is on screen. Opaque gallery /
  // footer sections pause the render loop entirely.
  const canvasActive =
    activeSection === 'hero' ? true : activeSection === 'footer' ? false : SECTION_BY_ID[activeSection].canvasVisible;

  const [minTier] = useState(initialTier);
  const [tier, setTier] = useState(minTier);

  const dpr: number | [number, number] = tier === 0 ? [1, 2] : tier === 1 ? [1, 1.5] : 1;

  return (
    <Canvas
      frameloop={canvasActive ? 'always' : 'never'}
      dpr={dpr}
      shadows={tier === 0 ? 'percentage' : false}
      camera={{
        fov: CAMERA_KEYS.heroStart.fov,
        near: 0.05,
        far: 70,
        position: [...CAMERA_KEYS.heroStart.position],
      }}
      gl={{
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onContextLost?.();
          },
          false,
        );
      }}
      onPointerMissed={() => {
        // Tapping empty space beside the bike leaves the part explorer.
        const state = useExperience.getState();
        if (state.selectedPart) state.setSelectedPart(null);
      }}
      className="r3f-canvas"
    >
      <color attach="background" args={['#d6c5af']} />
      <fog attach="fog" args={['#d6c5af', 11, 28]} />

      <Suspense fallback={null}>
        <StudioLighting tier={tier} />
        <Classic350 reducedMotion={reducedMotion} />
        <SceneReady />
      </Suspense>

      <StudioBackdrop />
      <ShowroomFloor tier={tier} />
      <CameraRig reducedMotion={reducedMotion} />
      <FreeLookControls />
      <PostEffects tier={tier} />
      <QualityGovernor minTier={minTier} onTier={setTier} />
    </Canvas>
  );
}
