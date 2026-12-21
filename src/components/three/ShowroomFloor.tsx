'use client';

/**
 * Honed black basalt / smoked obsidian showroom floor.
 *
 *  • MeshReflectorMaterial tuned for a velvety, crisp reflection of the bike,
 *    the headlamp beam and the brass rim glints (matte on the low tier).
 *  • Deep contact shadows under the tyres and centre stand.
 *  • The floor edge melts into the obsidian void through the scene fog
 *    (#070709, 9 → 24) — no radial colour overlay, so no visible ring seam.
 */

import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';

const FLOOR_SIZE = 30;
const FLOOR_COLOR = '#09090c';

export function ShowroomFloor({ tier }: { tier: number }) {
  const useReflector = tier < 2;

  return (
    <group>
      {/* Main obsidian floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        {useReflector ? (
          <MeshReflectorMaterial
            resolution={tier === 0 ? 512 : 256}
            blur={[300, 90]}
            mixBlur={0.92}
            mixStrength={2.4}
            roughness={0.41}
            depthScale={1.05}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.45}
            color={FLOOR_COLOR}
            metalness={0.62}
            mirror={0.62}
          />
        ) : (
          <meshStandardMaterial color={FLOOR_COLOR} roughness={0.44} metalness={0.55} envMapIntensity={0.55} />
        )}
      </mesh>

      {/* Deep, soft contact shadows under the tyres, engine and centre stand. */}
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={6.2}
        resolution={tier === 0 ? 512 : 256}
        far={2.4}
        blur={2.4}
        opacity={0.88}
        color="#000000"
      />

      {/* Low sheen pool under the bike: a soft champagne bounce on the basalt. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.003, 0.1]} renderOrder={1}>
        <circleGeometry args={[3.2, 48]} />
        <meshBasicMaterial color="#b08d57" transparent opacity={0.035} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog />
      </mesh>
    </group>
  );
}
