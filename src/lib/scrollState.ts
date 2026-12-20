/**
 * High-frequency scroll → scene state.
 *
 * ScrollController writes here from GSAP ScrollTrigger callbacks. The 3D scene
 * reads it inside useFrame. Keeping it outside React state avoids re-rendering
 * the component tree on every scroll tick.
 */

import {
  SCENE_SECTIONS,
  SECTION_BY_ID,
  type CameraPose,
  type SceneSection,
  type SceneSectionId,
  type SectionEffects,
  type SectionLights,
} from '@/config/timeline';
import { clamp, easeInOutCubic, lerp, lerp3 } from './utils';

export interface SceneFrameState {
  sectionId: SceneSectionId;
  /** Section scroll progress 0 → 1. */
  progress: number;
  camera: CameraPose;
  /** Base bike yaw for this scroll position (radians). */
  yaw: number;
  /** Exploded-view amount 0 → 1. */
  explode: number;
  idleYaw: number;
  idleSpeed: number;
  lights: SectionLights;
  effects: SectionEffects;
}

function initialFrame(): SceneFrameState {
  const first = SCENE_SECTIONS[0];
  return {
    sectionId: first.id,
    progress: 0,
    camera: first.camera.from,
    yaw: first.bike.yaw[0],
    explode: 0,
    idleYaw: first.bike.idleYaw,
    idleSpeed: first.bike.idleSpeed,
    lights: first.lights,
    effects: first.effects,
  };
}

/** Mutable singleton read by CameraRig / BikeModel / StudioLighting. */
export const scrollScene: SceneFrameState = initialFrame();

/** Reset to the hero's first frame (used on mount and reduced motion jumps). */
export function resetSceneState(): void {
  Object.assign(scrollScene, initialFrame());
}

/**
 * Convert a section + progress into concrete camera and object values.
 * Pure function so it is easy to test or reuse outside the DOM.
 */
export function sampleSection(section: SceneSection, progress: number): SceneFrameState {
  const p = clamp(progress, 0, 1);
  const q = section.holdAt >= 1 ? p : clamp(p / section.holdAt, 0, 1);
  const t = easeInOutCubic(q);

  const from = section.camera.from;
  const to = section.camera.to;

  // Exploded view rises and falls across the section, so it always ends at 0.
  const explode =
    section.bike.explodePeak > 0
      ? section.bike.explodePeak * Math.pow(Math.sin(Math.PI * p), 1.2)
      : 0;

  return {
    sectionId: section.id,
    progress: p,
    camera: {
      position: lerp3(from.position, to.position, t),
      target: lerp3(from.target, to.target, t),
      fov: lerp(from.fov, to.fov, t),
    },
    yaw: lerp(section.bike.yaw[0], section.bike.yaw[1], t),
    explode,
    idleYaw: section.bike.idleYaw,
    idleSpeed: section.bike.idleSpeed,
    lights: section.lights,
    effects: section.effects,
  };
}

/** Apply a section's sampled state to the singleton. */
export function writeSectionFrame(section: SceneSection, progress: number): void {
  Object.assign(scrollScene, sampleSection(section, progress));
}

/** Jump straight to a section's settled frame (for reduced-motion users). */
export function jumpToSection(id: SceneSectionId): void {
  writeSectionFrame(SECTION_BY_ID[id], 1);
}

/** Linearly blend the whole frame state (used for reduced-motion jumps). */
export function blendSceneState(from: SceneFrameState, to: SceneFrameState, t: number): SceneFrameState {
  return {
    sectionId: to.sectionId,
    progress: lerp(from.progress, to.progress, t),
    camera: {
      position: lerp3(from.camera.position, to.camera.position, t),
      target: lerp3(from.camera.target, to.camera.target, t),
      fov: lerp(from.camera.fov, to.camera.fov, t),
    },
    yaw: lerp(from.yaw, to.yaw, t),
    explode: lerp(from.explode, to.explode, t),
    idleYaw: to.idleYaw,
    idleSpeed: to.idleSpeed,
    lights: {
      key: lerp(from.lights.key, to.lights.key, t),
      rim: lerp(from.lights.rim, to.lights.rim, t),
      fill: lerp(from.lights.fill, to.lights.fill, t),
      ambient: lerp(from.lights.ambient, to.lights.ambient, t),
    },
    effects: {
      bloom: lerp(from.effects.bloom, to.effects.bloom, t),
      headlight: lerp(from.effects.headlight, to.effects.headlight, t),
      dust: lerp(from.effects.dust, to.effects.dust, t),
    },
  };
}
