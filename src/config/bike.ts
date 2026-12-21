/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  BIKE CONFIGURATION — model path, material presets, accessories, lights.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  The 3D bike is a real, fully textured Classic-style Royal Enfield model
 *  (generated with Tripo AI, public community gallery). It is optimized with
 *  gltf-transform and served with meshopt compression from /public/models.
 *
 *  The GLB is one textured mesh. Tap regions, paint, engine, exhaust, leather
 *  and wheel finishes are applied at runtime in components/three/Classic350.tsx
 *  with object-space masks, so no separate part meshes are needed.
 */

import type { Vec3 } from './timeline';

export const MODEL = {
  /** Public path to the GLB (meshopt-compressed, ~3.2 MB). */
  url: '/models/classic350-real.glb',
  position: [0, 0, 0] as Vec3,
  scale: 1,
  /** Fallback poster shown while WebGL starts or if it fails. */
  poster: '/images/poster.jpg',
} as const;

export const MODEL_RULES = {
  /** Steering assembly that pulls forward during the exploded view. */
  steeringNode: /steering/i,
  frontWheelNode: /wheel.*front|front.*wheel/i,
  rearWheelNode: /wheel.*rear|rear.*wheel/i,
  /** Max world-space Z travel of the front assembly during explode (metres). */
  explodeFrontZ: 0.26,
  explodeRearZ: 0.18,
} as const;

/* ── Material presets ─────────────────────────────────────────────────────── */

export const MATTE_FINISH = {
  color: '#0d0d0f',
  roughness: 0.82,
  metalness: 0.2,
  clearcoat: 0.06,
  clearcoatRoughness: 0.88,
  envMapIntensity: 0.7,
  sheen: 0.25,
  sheenRoughness: 0.8,
  sheenColor: '#5b5146',
} as const;

/**
 * Material patterns → presets. Order matters: the first match wins.
 * The shipped GLB has material names such as `motorcycle_paint_mint_x`,
 * `motorcycle_engine_cream_x.001`, `motorcycle_metal_white_x.003`, etc.
 */
export const MATERIAL_RULES: ReadonlyArray<{
  id: string;
  match: RegExp;
  preset: MaterialPresetName;
}> = [
  { id: 'headlight-lens', match: /lamp|headlight.*lens|lens/i, preset: 'headlight' },
  { id: 'mirror-glass', match: /mirror/i, preset: 'mirror' },
  { id: 'paint', match: /paint|tank|bodywork|fender/i, preset: 'matteBlack' },
  { id: 'seat', match: /seat|saddle/i, preset: 'seat' },
  { id: 'tire', match: /tire|tyre|rubber/i, preset: 'rubber' },
  { id: 'frame', match: /frame|chassis/i, preset: 'frame' },
  { id: 'engine', match: /engine|block|cylinder|fins/i, preset: 'engine' },
  { id: 'white-metal', match: /metal_white|metal|chrome|exhaust|handlebar|rim/i, preset: 'chrome' },
];

export type MaterialPresetName =
  | 'matteBlack'
  | 'chrome'
  | 'copper'
  | 'engine'
  | 'frame'
  | 'seat'
  | 'rubber'
  | 'mirror'
  | 'headlight'
  | 'pbrBody';

export interface MaterialPreset {
  color: string;
  roughness: number;
  metalness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  envMapIntensity?: number;
  sheen?: number;
  sheenRoughness?: number;
  sheenColor?: string;
  emissive?: string;
  emissiveIntensity?: number;
}

/**
 * Every preset used by BikeModel. Edit colours and roughness here to restyle
 * the whole bike without touching the scene.
 */
export const MATERIAL_PRESETS: Record<Exclude<MaterialPresetName, 'seat' | 'pbrBody'>, MaterialPreset> = {
  matteBlack: { ...MATTE_FINISH },
  chrome: {
    color: '#b9b8b3',
    roughness: 0.18,
    metalness: 1,
    envMapIntensity: 1.25,
  },
  /** Warm brass used for accent details: sump guard, bar-end mirrors, wheel hubs. */
  copper: {
    color: '#b08d57',
    roughness: 0.32,
    metalness: 0.95,
    envMapIntensity: 1.15,
  },
  /** Brushed gunmetal for the engine castings. */
  engine: {
    color: '#5a5b5e',
    roughness: 0.36,
    metalness: 0.9,
    envMapIntensity: 1.0,
  },
  frame: {
    color: '#0c0c0e',
    roughness: 0.56,
    metalness: 0.55,
    envMapIntensity: 0.65,
  },
  rubber: {
    color: '#070708',
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.35,
  },
  mirror: {
    color: '#d7d9dc',
    // Satin rather than mirror-smooth: avoids HDRI sparkle under bloom + grain.
    roughness: 0.22,
    metalness: 1,
    envMapIntensity: 1.25,
  },
  headlight: {
    color: '#f2dfc4',
    roughness: 0.22,
    metalness: 0.0,
    emissive: '#ffc27a',
    emissiveIntensity: 0.05,
    envMapIntensity: 0.6,
  },
};

/**
 * PBR body mesh: the texture atlas carries most of the bike (tank, engine,
 * seat, wheels). lib/stealthAtlas.ts recolours that atlas into Stealth Black
 * at load time and builds a matching roughness/metalness map; these values
 * control the lighting response of the new material. The tint/roughnessBoost
 * pair is only used by the fallback path when the atlas cannot be recoloured
 * (e.g. a tainted canvas or a model without readable image data).
 */
export const PBR_BODY = {
  tint: '#6d6e72',
  envMapIntensity: 0.95,
  roughnessBoost: 0.18,
} as const;

/* ── Seat / leather finishes (configurator) ───────────────────────────────── */

export type SeatStyle = 'onyx' | 'cognac';

export const SEAT_MATERIALS: Record<SeatStyle, MaterialPreset> = {
  onyx: {
    color: '#0f0f10',
    roughness: 0.72,
    metalness: 0.02,
    sheen: 0.35,
    sheenRoughness: 0.7,
    sheenColor: '#5a4a3a',
    envMapIntensity: 0.5,
  },
  cognac: {
    color: '#5a3520',
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: '#c48a5c',
    envMapIntensity: 0.6,
  },
};

/* ── Accessories (configurator) ───────────────────────────────────────────── */

export type WheelStyle = 'silver' | 'stealth' | 'brass';
export type MirrorStyle = 'chrome' | 'brass' | 'black';

export interface AccessoryOption<T extends string> {
  id: T;
  label: string;
  detail: string;
  /** Small colour swatch in the UI. */
  swatch: string;
}

export const WHEEL_OPTIONS: AccessoryOption<WheelStyle>[] = [
  { id: 'silver', label: 'Silver alloy', detail: 'Factory machined finish', swatch: '#b9b8b3' },
  { id: 'stealth', label: 'Matte black', detail: 'Blacked-out alloy', swatch: '#18181a' },
  { id: 'brass', label: 'Brushed brass', detail: 'Concept warm metal', swatch: '#b08d57' },
];

export const SEAT_OPTIONS: AccessoryOption<SeatStyle>[] = [
  { id: 'onyx', label: 'Onyx', detail: 'Matte black leather', swatch: '#141415' },
  { id: 'cognac', label: 'Cognac', detail: 'Warm brown leather', swatch: '#5a3520' },
];

export const MIRROR_OPTIONS: AccessoryOption<MirrorStyle>[] = [
  { id: 'chrome', label: 'Round chrome', detail: 'Classic bar mirrors', swatch: '#c9c9c6' },
  { id: 'brass', label: 'Brushed brass', detail: 'Warm brass mirror shells', swatch: '#b08d57' },
  { id: 'black', label: 'Matte black', detail: 'Blacked-out mirror shells', swatch: '#18181a' },
];

/* ── Lighting setup ───────────────────────────────────────────────────────── */

/**
 * Base positions and colours for the studio rig. Intensities are animated by
 * the timeline; these values are the reference points.
 */
export const LIGHT_RIG = {
  key: {
    color: '#ffd2a1', // warm key
    position: [3.2, 4.2, 3.4] as Vec3,
    target: [0, 0.68, 0] as Vec3,
    angle: 0.52,
    penumbra: 0.85,
    distance: 18,
  },
  rim: {
    color: '#9cc0ff', // cool rim
    position: [-3.4, 2.6, -3.6] as Vec3,
    target: [0, 0.8, 0] as Vec3,
    angle: 0.7,
    penumbra: 0.9,
    distance: 18,
  },
  fill: {
    color: '#b08d57', // muted copper kicker
    position: [0.6, 0.6, 4.6] as Vec3,
    target: [0, 0.6, 0.2] as Vec3,
    angle: 0.8,
    penumbra: 1,
    distance: 12,
  },
  headlight: {
    color: '#ffd7a3',
    position: [0, 0.92, 1.0] as Vec3,
    target: [0, 0.35, 7] as Vec3,
    angle: 0.3,
    penumbra: 0.75,
    distance: 12,
    /** Peak candela when switched on. */
    intensity: 38,
  },
  ambient: {
    color: '#7c8796',
    intensity: 0.16,
  },
  environmentIntensity: 0.55,
} as const;

/* ── Camera feel ──────────────────────────────────────────────────────────── */

export const CAMERA_FEEL = {
  /** Damping speed for camera position/target (higher = snappier). */
  damping: 7.2,
  /** Subtle organic idle camera breathing, in metres / degrees. */
  breathPos: 0.012,
  breathTarget: 0.008,
  /** Extra FOV (degrees) added during fast scroll bursts. */
  fovBoost: 1.0,
  /** Mouse parallax strength in metres. */
  parallaxX: 0.18,
  parallaxY: 0.08,
  /** Extra distance multiplier cap on narrow (portrait) screens. */
  mobileMaxPullback: 2.2,
  /** Orbit limits for Free Look mode, in radians, around the current pose. */
  freeLookAzimuth: 0.95,
  freeLookPolar: 0.38,
} as const;
