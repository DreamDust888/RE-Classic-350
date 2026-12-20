'use client';

/**
 * Warm daylight studio rig:
 *  • HDRI environment for soft reflections on paint and chrome
 *  • big warm key from the upper right (the sunbeam side)
 *  • warm bounce fill from the left and a soft back rim
 *  • a directional "sun" that casts the long soft shadow
 * Intensities follow the active timeline section (damped for smooth changes).
 */

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { LIGHT_RIG } from '@/config/bike';
import { scrollScene } from '@/lib/scrollState';

export function StudioLighting({ tier }: { tier: number }) {
  const keyRef = useRef<THREE.SpotLight>(null);
  const rimRef = useRef<THREE.SpotLight>(null);
  const fillRef = useRef<THREE.SpotLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  /* Spotlights need explicit target objects added to the scene graph. */
  const targets = useMemo(
    () => ({
      key: new THREE.Object3D(),
      rim: new THREE.Object3D(),
      fill: new THREE.Object3D(),
    }),
    [],
  );

  useEffect(() => {
    targets.key.position.set(0, 0.7, 0);
    targets.rim.position.set(0, 0.8, 0);
    targets.fill.position.set(0, 0.65, 0);
    targets.key.updateMatrixWorld();
    targets.rim.updateMatrixWorld();
    targets.fill.updateMatrixWorld();
    if (keyRef.current) keyRef.current.target = targets.key;
    if (rimRef.current) rimRef.current.target = targets.rim;
    if (fillRef.current) fillRef.current.target = targets.fill;
    if (sunRef.current) {
      sunRef.current.target.position.set(0, 0.4, 0);
      sunRef.current.target.updateMatrixWorld();
      sunRef.current.shadow.camera.left = -3;
      sunRef.current.shadow.camera.right = 3;
      sunRef.current.shadow.camera.top = 3;
      sunRef.current.shadow.camera.bottom = -3;
      sunRef.current.shadow.camera.near = 0.5;
      sunRef.current.shadow.camera.far = 16;
      sunRef.current.shadow.camera.updateProjectionMatrix();
    }
  }, [targets]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { lights } = scrollScene;
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.damp(keyRef.current.intensity, lights.key * 1.08, 2.6, dt);
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.damp(rimRef.current.intensity, lights.rim * 0.42, 2.6, dt);
    }
    if (fillRef.current) {
      fillRef.current.intensity = THREE.MathUtils.damp(fillRef.current.intensity, lights.fill * 1.15, 2.6, dt);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(ambientRef.current.intensity, lights.ambient * 2.9, 2.6, dt);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.damp(hemiRef.current.intensity, lights.ambient * 3.8, 2.6, dt);
    }
  });

  return (
    <group>
      {/* Local studio HDRI — no runtime CDN dependency. */}
      <Environment files="/hdri/studio.hdr" background={false} environmentIntensity={0.85} />

      {/* Warm key from the upper right, the sunbeam side. */}
      <spotLight
        ref={keyRef}
        color="#fff5e8"
        position={[3.4, 4.6, 3.2]}
        angle={0.62}
        penumbra={0.9}
        distance={20}
        decay={2}
        intensity={78}
        castShadow={tier === 0}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Warm bounce from the left so the exhaust side keeps detail. */}
      <spotLight
        ref={fillRef}
        color="#f7e8d4"
        position={[-3.8, 2.2, 2.0]}
        angle={0.85}
        penumbra={1}
        distance={16}
        decay={2}
        intensity={20}
      />

      {/* Soft back rim to separate the tail from the wall. */}
      <spotLight
        ref={rimRef}
        color="#ffdcb4"
        position={[-2.4, 3.2, -3.4]}
        angle={0.8}
        penumbra={1}
        distance={16}
        decay={2}
        intensity={60}
      />

      {/* Long soft sun shadow, from the top right and slightly behind. */}
      <directionalLight
        ref={sunRef}
        color="#fff0dc"
        position={[4.4, 6.4, -1.6]}
        intensity={1.2}
        castShadow={tier === 0}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />

      {/* Bright warm ambient so the black paint keeps its form. */}
      <ambientLight ref={ambientRef} color="#efe7db" intensity={0.5} />
      <hemisphereLight ref={hemiRef} args={['#fff9f1', '#8c7c68', 0.7]} />

      <primitive object={targets.key} />
      <primitive object={targets.rim} />
      <primitive object={targets.fill} />
    </group>
  );
}
