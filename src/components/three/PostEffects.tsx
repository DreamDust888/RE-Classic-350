'use client';

/**
 * Postprocessing:
 *   high tier:   Bloom + Chromatic Aberration + soft-light Noise + Vignette
 *   medium:      Bloom + Vignette
 *   low:         Bloom + Vignette, no multisampling
 * Bloom intensity follows the active section (damped).
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction, type BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { scrollScene } from '@/lib/scrollState';

export function PostEffects({ tier }: { tier: number }) {
  const bloomRef = useRef<BloomEffect | null>(null);
  // Kept very small: any more and bright studio highlights fringe into
  // coloured speckles once film grain is applied after it.
  const offset = useMemo(() => new THREE.Vector2(0.00035, 0.00045), []);

  useFrame((_, delta) => {
    const effect = bloomRef.current;
    if (!effect) return;
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-3 * dt);
    // Soft, daylight-appropriate bloom: only bright speculars and the lamp glow.
    const target = scrollScene.effects.bloom * 0.26;
    effect.intensity = Math.max(0, effect.intensity + (target - effect.intensity) * blend);
  });

  return (
    <EffectComposer multisampling={tier === 0 ? 4 : 0} enableNormalPass={false}>
      <Bloom
        ref={bloomRef as never}
        mipmapBlur
        intensity={0.18}
        luminanceThreshold={0.92}
        luminanceSmoothing={0.22}
        radius={0.62}
      />
      {tier === 0 ? (
        <>
          <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={offset} />
          <Noise blendFunction={BlendFunction.NORMAL} opacity={0.016} />
        </>
      ) : null}
      <Vignette eskil={false} offset={0.38} darkness={0.3} />
    </EffectComposer>
  );
}
