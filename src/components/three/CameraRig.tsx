'use client';

/**
 * Drives the camera from the scroll timeline (lib/scrollState.ts).
 *
 *  • Damped follow of the sampled pose so Lenis / scroll jitter never shows.
 *    Tight damping (CAMERA_FEEL.damping) keeps the camera locked to scroll.
 *  • Responsive framing: on narrow portrait screens the camera pulls back and
 *    the horizontal target offset shrinks so the bike stays centred and fits.
 *  • Subtle mouse parallax + organic idle breathing (off for reduced motion).
 *  • Tiny FOV expansion during fast scroll bursts.
 *  • Pauses while Free Look (OrbitControls) is active.
 *
 *  Zero heap allocations inside useFrame: every scratch vector is reused.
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
  const frameTarget = useRef(new THREE.Vector3());
  const prevPos = useRef(new THREE.Vector3());
  const hasPrev = useRef(false);
  const deltaPos = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const fovBoost = useRef(0);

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

  useFrame((state, delta) => {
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
      desiredTarget.current.set(focus.target[0], focus.target[1], focus.target[2]);
      desiredPos.current.set(focus.position[0], focus.position[1], focus.position[2]);
      desiredPos.current.sub(desiredTarget.current).multiplyScalar(lerp(1, 1.35, centering)).add(desiredTarget.current);
    } else {
      frameTarget.current.set(frame.target[0], frame.target[1], frame.target[2]);
      desiredTarget.current.copy(frameTarget.current);
      desiredTarget.current.x *= lerp(1, 0.12, centering);

      desiredPos.current.set(frame.position[0], frame.position[1], frame.position[2]);
      // Scale the camera's offset from the target (keeps framing angle intact).
      desiredPos.current.sub(frameTarget.current).multiplyScalar(pullback).add(frameTarget.current);
      // Compensate for the target shift so the bike stays centred on mobile.
      desiredPos.current.x -= frameTarget.current.x * lerp(1, 0.12, centering);
    }

    // Organic idle breathing: tiny drift of camera and target, never static.
    if (!reducedRef.current) {
      const t = state.clock.elapsedTime;
      const breath = focus ? 0.35 : 1;
      desiredPos.current.y += Math.sin(t * 0.48) * CAMERA_FEEL.breathPos * breath;
      desiredPos.current.x += Math.sin(t * 0.33 + 1.4) * CAMERA_FEEL.breathPos * 0.7 * breath;
      desiredTarget.current.y += Math.sin(t * 0.41 + 0.7) * CAMERA_FEEL.breathTarget * breath;
    }

    // Mouse parallax (a small offset on camera + target for depth).
    const px = reducedRef.current || focus ? 0 : pointer.current.x;
    const py = reducedRef.current || focus ? 0 : pointer.current.y;
    desiredPos.current.x += px * CAMERA_FEEL.parallaxX;
    desiredPos.current.y += py * CAMERA_FEEL.parallaxY;
    desiredTarget.current.x -= px * CAMERA_FEEL.parallaxX * 0.22;
    desiredTarget.current.y -= py * CAMERA_FEEL.parallaxY * 0.22;

    // Fast scroll bursts open the lens by up to ~1° (off for reduced motion).
    const boostTarget = (() => {
      if (reducedRef.current) return 0;
      if (!hasPrev.current) return 0;
      deltaPos.current.copy(desiredPos.current).sub(prevPos.current);
      const speed = deltaPos.current.length() / Math.max(dt, 0.001);
      return clamp(speed / 5.5, 0, 1) * CAMERA_FEEL.fovBoost;
    })();
    fovBoost.current = THREE.MathUtils.damp(fovBoost.current, boostTarget, 5, dt);
    prevPos.current.copy(desiredPos.current);
    hasPrev.current = true;

    const lambda = CAMERA_FEEL.damping;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.current.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.current.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.current.z, lambda, dt);

    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, desiredTarget.current.x, lambda, dt);
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, desiredTarget.current.y, lambda, dt);
    lookAt.current.z = THREE.MathUtils.damp(lookAt.current.z, desiredTarget.current.z, lambda, dt);

    const nextFov = THREE.MathUtils.damp(
      camera.fov,
      (focus ? focus.fov : frame.fov) + fovBoost.current,
      lambda,
      dt,
    );
    if (Math.abs(nextFov - camera.fov) > 0.001) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}
