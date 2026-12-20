'use client';

/**
 * Free Look: drei OrbitControls layered over the scroll camera.
 *
 * Only mounted while the Free Look toggle is on, so OrbitControls never
 * attaches listeners or blocks touch scrolling on the canvas when it is off.
 * Limits are set relative to the camera pose at the moment Free Look starts,
 * so the user can never flip under the floor or spin behind walls. Zoom and
 * pan are disabled; scroll keeps driving the page.
 */

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_FEEL } from '@/config/bike';
import { useExperience } from '@/store/useExperience';

/** Mounted only while Free Look is active. */
function FreeLookRig() {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Orbit around a point in front of the camera (roughly the bike), and
    // limit the orbit relative to the current scroll pose.
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    const target = camera.position.clone().addScaledVector(direction, 2.4);
    controls.target.copy(target);

    const offset = camera.position.clone().sub(target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    controls.minAzimuthAngle = spherical.theta - CAMERA_FEEL.freeLookAzimuth;
    controls.maxAzimuthAngle = spherical.theta + CAMERA_FEEL.freeLookAzimuth;
    controls.minPolarAngle = Math.max(0.3, spherical.phi - CAMERA_FEEL.freeLookPolar);
    controls.maxPolarAngle = Math.min(1.48, spherical.phi + CAMERA_FEEL.freeLookPolar);
    controls.enabled = true;
    controls.update();

    // While orbiting, the canvas claims touch gestures for rotation.
    const previousTouchAction = gl.domElement.style.touchAction;
    gl.domElement.style.touchAction = 'none';
    return () => {
      gl.domElement.style.touchAction = previousTouchAction || 'pan-y';
    };
  }, [camera, gl]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled
      makeDefault={false}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.42}
    />
  );
}

export function FreeLookControls() {
  const enabled = useExperience((state) => state.freeLook);
  const gl = useThree((state) => state.gl);

  /* When Free Look is off the canvas lets vertical swipes scroll the page. */
  useEffect(() => {
    if (!enabled) gl.domElement.style.touchAction = 'pan-y';
  }, [enabled, gl]);

  return enabled ? <FreeLookRig /> : null;
}
