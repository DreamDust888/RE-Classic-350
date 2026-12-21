'use client';

/**
 * Obsidian Nocturne lighting rig — no daylight multipliers.
 *
 *  • Warm champagne key light from the upper right. Its azimuth sweeps gently
 *    across the bike during the Finish and Engine chapters so the matte sheen
 *    rolls over the teardrop tank.
 *  • Crisp cool steel-blue rim (#9cc0ff → #b8d4ff) carving the matte black
 *    fenders, tank crest, bars and exhaust against the obsidian void.
 *  • Low copper kicker fill warming the engine cooling fins.
 *  • Tight 2048² shadow maps on the high tier for crisp tyre / spoke shadows.
 *  • Low environment intensity so blacks stay velvety while chrome, brass and
 *    the headlamp lens still gleam.
 */

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { scrollScene } from '@/lib/scrollState';

const ENVIRONMENT_INTENSITY = 0.42;
const KEY_BASE_AZIMUTH = 0.86; // radians, from +Z toward +X
const KEY_RADIUS = 5.6;
const KEY_HEIGHT = 4.4;
const KEY_TARGET_Y = 0.72;

export function StudioLighting({ tier }: { tier: number }) {
  const keyRef = useRef<THREE.SpotLight>(null);
  const rimRef = useRef<THREE.SpotLight>(null);
  const fillRef = useRef<THREE.SpotLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const shadowRef = useRef<THREE.DirectionalLight>(null);
  const sweepPhase = useRef(0);

  const targets = useMemo(
    () => ({
      key: new THREE.Object3D(),
      rim: new THREE.Object3D(),
      fill: new THREE.Object3D(),
    }),
    [],
  );

  useEffect(() => {
    targets.key.position.set(0, KEY_TARGET_Y, 0.05);
    targets.rim.position.set(0, 0.82, 0);
    targets.fill.position.set(0, 0.5, 0.1);
    targets.key.updateMatrixWorld();
    targets.rim.updateMatrixWorld();
    targets.fill.updateMatrixWorld();
    if (keyRef.current) keyRef.current.target = targets.key;
    if (rimRef.current) rimRef.current.target = targets.rim;
    if (fillRef.current) fillRef.current.target = targets.fill;
    if (shadowRef.current) {
      const cam = shadowRef.current.shadow.camera;
      cam.left = -2.0;
      cam.right = 2.0;
      cam.top = 2.0;
      cam.bottom = -2.0;
      cam.near = 1;
      cam.far = 14;
      cam.updateProjectionMatrix();
      shadowRef.current.target.position.set(0, 0.45, 0);
      shadowRef.current.target.updateMatrixWorld();
    }
  }, [targets]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { lights, sectionId, progress } = scrollScene;

    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.damp(keyRef.current.intensity, lights.key * 1.0, 2.4, dt);

      /* Gentle azimuth sweep in Finish and Engine so sheen rolls over the tank. */
      const sweeping = sectionId === 'finish' || sectionId === 'engine';
      const targetSweep = sweeping ? Math.sin(Math.PI * Math.min(1, Math.max(0, progress / 0.85))) * 0.62 : 0;
      sweepPhase.current = THREE.MathUtils.damp(sweepPhase.current, targetSweep, 1.8, dt);
      const theta = KEY_BASE_AZIMUTH + sweepPhase.current;
      keyRef.current.position.set(Math.sin(theta) * KEY_RADIUS, KEY_HEIGHT, Math.cos(theta) * KEY_RADIUS);
    }

    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.damp(rimRef.current.intensity, lights.rim * 0.9, 2.4, dt);
    }
    if (fillRef.current) {
      fillRef.current.intensity = THREE.MathUtils.damp(fillRef.current.intensity, lights.fill * 1.45, 2.4, dt);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(ambientRef.current.intensity, lights.ambient * 0.24, 2.4, dt);
    }
    if (shadowRef.current) {
      shadowRef.current.intensity = THREE.MathUtils.damp(shadowRef.current.intensity, 0.55 + lights.key * 0.008, 2.4, dt);
    }
  });

  const high = tier === 0;

  return (
    <group>
      {/* Local studio HDRI — low intensity keeps shadows deep, speculars alive. */}
      <Environment files="/hdri/studio.hdr" background={false} environmentIntensity={ENVIRONMENT_INTENSITY} />

      {/* Warm champagne key from the upper right (casts the crisp shadow). */}
      <spotLight
        ref={keyRef}
        color="#ffd9ae"
        position={[3.8, KEY_HEIGHT, 3.4]}
        angle={0.58}
        penumbra={0.92}
        distance={20}
        decay={2}
        intensity={70}
        castShadow={high}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />

      {/* Low copper / brass kicker fill for the engine cooling fins. */}
      <spotLight
        ref={fillRef}
        color="#c8935a"
        position={[-2.2, 0.55, 3.4]}
        angle={0.9}
        penumbra={1}
        distance={12}
        decay={2}
        intensity={20}
      />

      {/* Cool steel-blue rim from behind-left: razor edges on black bodywork. */}
      <spotLight
        ref={rimRef}
        color="#a9c8ff"
        position={[-3.4, 2.9, -3.6]}
        angle={0.82}
        penumbra={0.88}
        distance={18}
        decay={2}
        intensity={85}
      />

      {/* Second cool rim high on the right, for the tank crest and handlebars. */}
      <spotLight
        color="#c3d8ff"
        position={[3.0, 3.6, -2.8]}
        angle={0.62}
        penumbra={1}
        distance={18}
        decay={2}
        intensity={38}
      />

      {/* Tight-frustum shadow key: crisp tyre and spoke shadows on the basalt. */}
      <directionalLight
        ref={shadowRef}
        color="#ffe2bd"
        position={[3.0, 5.4, -1.4]}
        intensity={1.0}
        castShadow={high}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Whisper of cool ambient so blacks never crush to pure zero. */}
      <ambientLight ref={ambientRef} color="#8894a8" intensity={0.04} />

      <primitive object={targets.key} />
      <primitive object={targets.rim} />
      <primitive object={targets.fill} />
    </group>
  );
}
