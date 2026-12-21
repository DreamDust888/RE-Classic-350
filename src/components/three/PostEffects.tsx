'use client';

/**
 * Postprocessing tuned for the dark studio:
 *   high tier:   Bloom (mipmap halation) + subtle Chromatic Aberration + Vignette
 *   medium/low:  Bloom + Vignette
 * The WebGL film grain was removed — the CSS `.film-grain` layer already adds
 * a single, cheap grain pass on top of everything.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, SMAA, Vignette } from '@react-three/postprocessing';
import { BlendFunction, type BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { scrollScene } from '@/lib/scrollState';

export function PostEffects({ tier }: { tier: number }) {
  const bloomRef = useRef<BloomEffect | null>(null);
  const offset = useMemo(() => new THREE.Vector2(0.00028, 0.00036), []);
  const speed = useRef(0);
  const prevPos = useRef<THREE.Vector3 | null>(null);
  const scratch = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    /* Chromatic aberration breathes a hair wider during fast camera moves. */
    if (tier === 0) {
      const camPos = state.camera.position;
      const prev = prevPos.current;
      if (!prev) prevPos.current = camPos.clone();
      else {
        scratch.current.copy(camPos).sub(prev);
        prev.copy(camPos);
        const targetSpeed = Math.min(1, scratch.current.length() / Math.max(dt, 0.001) / 6);
        speed.current = THREE.MathUtils.damp(speed.current, targetSpeed, 4, dt);
      }
      const k = 1 + speed.current * 0.9;
      offset.set(0.00028 * k, 0.00036 * k);
    }

    const effect = bloomRef.current;
    if (!effect) return;
    const blend = 1 - Math.exp(-3 * dt);
    /* Dark-studio bloom: lamp beam, rim highlights and brushed brass glow. */
    const target = scrollScene.effects.bloom * 0.52;
    effect.intensity = Math.max(0, effect.intensity + (target - effect.intensity) * blend);
  });

  return (
    /*
     * MSAA on the composer's HDR buffers proved unstable (intermittent black
     * frames with mipmap bloom on ANGLE/D3D11), so edge smoothing uses SMAA
     * instead: one cheap pass and no multisampled render targets.
     */
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        ref={bloomRef as never}
        mipmapBlur
        intensity={0.3}
        luminanceThreshold={0.89}
        luminanceSmoothing={0.18}
        radius={0.68}
      />
      {tier === 0 ? <SMAA /> : null}
      {tier === 0 ? (
        <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={offset} radialModulation modulationOffset={0.6} />
      ) : null}
      <Vignette eskil={false} offset={0.3} darkness={0.62} />
    </EffectComposer>
  );
}
