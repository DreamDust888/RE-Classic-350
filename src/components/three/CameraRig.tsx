'use client';

/**
 * Drives the camera from the scroll timeline (lib/scrollState.ts).
 *
 * • Damped follow of the sampled pose so Lenis / scroll jitter never shows.
 * • Responsive framing: on narrow portrait screens the camera pulls back and
 *   the horizontal target offset shrinks so the bike stays centred and fits.
 * • Subtle mouse parallax (disabled for reduced motion and Free Look).
 * • Pauses while Free Look (OrbitControls) is active.
 */

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_FEEL } from '@/config/bike';
import { PART_BY_ID } from '@/config/parts';
import { scrollScene } from '@/lib/scrollState';
import { clamp, lerp } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';

export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const freeLook = useExperience((state) => state.freeLook);
  const selectedPart = useExperience((state) => state.selectedPart);
  const focusRef = useRef(selectedPart);
  focusRef.current = selectedPart;

  const lookAt = useRef(new THREE.Vector3(...scrollScene.camera.target));
  const pointer = useRef({ x: 0, y: 0 });
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  /* Track the pointer over the whole window, not only over the canvas. */
  useEffect(() => {
    if (reducedMotion) {
      pointer.current.x = 0;
      pointer.current.y = 0;
      return;
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  /* Snap to the initial keyframe before the first rendered frame. */
  useEffect(() => {
    camera.position.set(...scrollScene.camera.position);
    camera.fov = scrollScene.camera.fov;
    camera.updateProjectionMatrix();
    lookAt.current.set(...scrollScene.camera.target);
    camera.lookAt(lookAt.current);
    // Only on mount: scrollScene is a singleton.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (freeLook) {
      // Keep a sensible look target in front of the camera so that leaving
      // Free Look blends smoothly back to the scroll pose.
      camera.getWorldDirection(forward.current);
      lookAt.current.copy(camera.position).addScaledVector(forward.current, 2.4);
      return;
    }

    const frame = scrollScene.camera;
    const focus = focusRef.current ? PART_BY_ID[focusRef.current].focus : null;
    const aspect = sizeRef.current.width / Math.max(1, sizeRef.current.height);

    // Portrait / narrow screens: pull back and centre the composition.
    const pullback = clamp(1.1 / aspect, 1, CAMERA_FEEL.mobileMaxPullback);
    const centering = clamp((1.05 - aspect) / 0.55, 0, 1);

    if (focus) {
      // Part explorer: fly to the tapped part.
      desiredTarget.current.set(...focus.target);
      desiredPos.current.set(...focus.position);
      desiredPos.current.sub(desiredTarget.current).multiplyScalar(lerp(1, 1.35, centering)).add(desiredTarget.current);
    } else {
      desiredTarget.current.set(...frame.target);
      desiredTarget.current.x *= lerp(1, 0.12, centering);

      desiredPos.current.set(...frame.position);
      // Scale the camera's offset from the target (keeps framing angle intact).
      desiredPos.current.sub(new THREE.Vector3(...frame.target)).multiplyScalar(pullback).add(new THREE.Vector3(...frame.target));
      // Compensate for the target shift so the bike stays centred on mobile.
      desiredPos.current.x -= new THREE.Vector3(...frame.target).x * lerp(1, 0.12, centering);
    }

    // Mouse parallax (a small offset on camera + target for depth).
    const px = reducedRef.current || focus ? 0 : pointer.current.x;
    const py = reducedRef.current || focus ? 0 : pointer.current.y;
    desiredPos.current.x += px * CAMERA_FEEL.parallaxX;
    desiredPos.current.y += py * CAMERA_FEEL.parallaxY;
    desiredTarget.current.x -= px * CAMERA_FEEL.parallaxX * 0.22;
    desiredTarget.current.y -= py * CAMERA_FEEL.parallaxY * 0.22;

    const lambda = CAMERA_FEEL.damping;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, lambda, dt);

    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, desiredTarget.current.x, lambda, dt);
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, desiredTarget.current.y, lambda, dt);
    lookAt.current.z = THREE.MathUtils.damp(lookAt.current.z, desiredTarget.current.z, lambda, dt);

    const nextFov = THREE.MathUtils.damp(camera.fov, focus ? focus.fov : frame.fov, lambda, dt);
    if (Math.abs(nextFov - camera.fov) > 0.001) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}
