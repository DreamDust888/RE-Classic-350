'use client';

/**
 * Warm studio floor in the tone of the reference photo:
 *  • pale stone / polished concrete (MeshReflectorMaterial on desktop, matte on low tier)
 *  • soft soft-edged contact shadow under the bike and stand
 *  • a radial blend that melts the floor edge into the wall colour
 */

import { useMemo } from 'react';
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';

const FLOOR_SIZE = 26;

const FADE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FADE_FRAGMENT = `
  varying vec2 vUv;
  uniform vec3 uColor;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    // Transparent near the bike, warm haze toward the far edges of the floor.
    float alpha = smoothstep(0.22, 0.78, r) * 0.92;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function ShowroomFloor({ tier }: { tier: number }) {
  const fadeUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#c3b099') },
    }),
    [],
  );

  const useReflector = tier < 2;

  return (
    <group>
      {/* Main floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        {useReflector ? (
          <MeshReflectorMaterial
            resolution={tier === 0 ? 512 : 256}
            blur={[320, 110]}
            mixBlur={1}
            mixStrength={0.9}
            roughness={0.58}
            depthScale={0.9}
            minDepthThreshold={0.3}
            maxDepthThreshold={1.5}
            color="#a0907c"
            metalness={0.04}
            mirror={0.3}
          />
        ) : (
          <meshStandardMaterial color="#a0907c" roughness={0.62} metalness={0.03} envMapIntensity={0.5} />
        )}
      </mesh>

      {/* Soft contact shadow under the bike and stand. */}
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={6.5}
        resolution={tier === 0 ? 512 : 256}
        far={2.2}
        blur={2.8}
        opacity={0.68}
        color="#241a12"
      />

      {/* Radial blend into the warm haze. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]} renderOrder={2}>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        <shaderMaterial
          uniforms={fadeUniforms}
          vertexShader={FADE_VERTEX}
          fragmentShader={FADE_FRAGMENT}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
