/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SCROLL TIMELINE — the single source of truth for the pinned 3D experience.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  How it works
 *  ------------
 *  The canvas is fixed behind the page. Every section below is a tall DOM
 *  section with a sticky, full-viewport content layer. One ScrollTrigger per
 *  section (see components/sections/ScrollController.tsx) maps the section's
 *  scroll progress (0 → 1) onto the values in this file.
 *
 *  Camera keyframes
 *  ----------------
 *  CAMERA_KEYS holds the named poses. A section always starts at the previous
 *  section's end pose, so the move is continuous across the whole page.
 *  `holdAt` is the fraction of the section over which the camera finishes its
 *  move. With `holdAt: 0.65` the camera settles at 65% of the section and then
 *  holds still while the content stays on screen.
 *
 *  Coordinates
 *  -----------
 *  Metres, Y up. The motorcycle faces +Z and stands on y = 0. Its length is
 *  about 2.1 m, height about 1.31 m. A camera pose is:
 *    position → where the camera sits
 *    target   → the point it looks at
 *    fov      → vertical field of view in degrees
 *
 *  Editing tips
 *  ------------
 *  • To reframe a section, change its `camera.to` key and the matching `from`
 *    key of the next section (they are reused by name below).
 *  • `bike.yaw` is in radians. Positive yaw turns the front (+Z) toward +X.
 *  • `bike.idleYaw` adds a slow sine rotation on top of the base yaw. Set 0 to
 *    stop a section from moving when the user is not scrolling.
 *  • `lights` values are Three.js candela (for spotlights) and a multiplier
 *    (for ambient). `effects.bloom` feeds the Bloom effect.
 *  • `heightVh` controls how much scroll distance a section consumes.
 */

export type Vec3 = readonly [number, number, number];

export interface CameraPose {
  position: Vec3;
  target: Vec3;
  fov: number;
}

export interface SectionLights {
  key: number;
  rim: number;
  fill: number;
  ambient: number;
}

export interface SectionEffects {
  /** Bloom strength in postprocessing. */
  bloom: number;
  /** Multiplier for the headlight when it is switched on (0–1). */
  headlight: number;
  /** Visibility of floating dust / sparkles (0–1). */
  dust: number;
}

export type SceneSectionId =
  | 'hero'
  | 'design'
  | 'finish'
  | 'engine'
  | 'ride'
  | 'configure'
  | 'specs'
  | 'gallery'
  | 'book';

export interface SceneSection {
  /** DOM id of the section element. Also used by anchor links. */
  id: SceneSectionId;
  /** Editorial number shown in the UI. */
  index: string;
  /** Short label used by the section rail. */
  label: string;
  /** Height of the scroll track, in viewport heights. */
  heightVh: number;
  /** Camera reaches `camera.to` at this fraction of section progress. */
  holdAt: number;
  /** Content starts fading up/out at this fraction. 1 disables the fade. */
  fadeAt: number;
  /** Whether the 3D canvas should render while this section is active. */
  canvasVisible: boolean;
  camera: { from: CameraPose; to: CameraPose };
  bike: {
    yaw: readonly [number, number];
    idleYaw: number;
    idleSpeed: number;
    /** Peak of the exploded-view wave (0 = off). */
    explodePeak: number;
  };
  lights: SectionLights;
  effects: SectionEffects;
}

/* ── Camera keyframes ─────────────────────────────────────────────────────── */

export const CAMERA_KEYS = {
  /** Hero: front-right three-quarter, bike framed to the right of the copy. */
  heroStart: {
    position: [2.55, 1.18, 4.3],
    target: [-0.62, 0.72, 0.06],
    fov: 33,
  },
  heroEnd: {
    position: [2.05, 1.05, 4.6],
    target: [-0.38, 0.72, 0.02],
    fov: 32,
  },
  /**
   * Design: pure side profile from -X. From this side the bike faces screen
   * right, so the orbit continues around the front of the bike as you scroll.
   */
  designEnd: {
    position: [-5.65, 1.0, 0.45],
    target: [-0.55, 0.72, 0.02],
    fov: 30,
  },
  /** Finish: macro move across the teardrop tank from the left side. */
  finishEnd: {
    position: [-1.16, 1.02, 0.42],
    target: [0, 0.86, 0.06],
    fov: 24,
  },
  /** Engine: close-up on the 349 cc J-series block from the left side. */
  engineEnd: {
    position: [-1.34, 0.62, 0.34],
    target: [0, 0.47, -0.04],
    fov: 27,
  },
  /** Ride: low front view, bike framed right for the configurator panel. */
  rideEnd: {
    position: [1.15, 1.06, 5.0],
    target: [-0.66, 0.74, 0.05],
    fov: 30.5,
  },
  /** Configurator end: a gentle push-in while the bike stays framed right. */
  configureEnd: {
    position: [1.72, 1.12, 4.78],
    target: [-0.74, 0.74, 0.04],
    fov: 31,
  },
  /** Specs: front three-quarter, bike shifts left behind the glass panel. */
  specsEnd: {
    position: [2.35, 1.3, 4.5],
    target: [0.78, 0.7, 0],
    fov: 32,
  },
  /** Gallery: camera drifts to a rear three-quarter while the gallery covers it. */
  galleryEnd: {
    position: [-2.4, 1.75, -4.6],
    target: [0, 0.72, 0],
    fov: 34,
  },
  /** Book: front three-quarter on the right, with the form on the left. */
  bookStart: {
    position: [1.55, 1.1, 4.7],
    target: [-0.82, 0.74, 0.04],
    fov: 31,
  },
} as const satisfies Record<string, CameraPose>;

/* ── Sections ─────────────────────────────────────────────────────────────── */

export const SCENE_SECTIONS: readonly SceneSection[] = [
  {
    id: 'hero',
    index: '01',
    label: 'Stealth',
    heightVh: 165,
    holdAt: 1,
    fadeAt: 0.86,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.heroStart, to: CAMERA_KEYS.heroEnd },
    bike: { yaw: [0.0, 0.04], idleYaw: 0.2, idleSpeed: 0.3, explodePeak: 0 },
    lights: { key: 58, rim: 95, fill: 14, ambient: 0.16 },
    effects: { bloom: 0.58, headlight: 1, dust: 0.72 },
  },
  {
    id: 'design',
    index: '02',
    label: 'Design',
    heightVh: 175,
    holdAt: 0.62,
    fadeAt: 0.88,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.heroEnd, to: CAMERA_KEYS.designEnd },
    bike: { yaw: [0.04, 0.02], idleYaw: 0.05, idleSpeed: 0.35, explodePeak: 0 },
    lights: { key: 78, rim: 105, fill: 18, ambient: 0.16 },
    effects: { bloom: 0.5, headlight: 1, dust: 0.15 },
  },
  {
    id: 'finish',
    index: '03',
    label: 'Finish',
    heightVh: 170,
    holdAt: 0.7,
    fadeAt: 0.86,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.designEnd, to: CAMERA_KEYS.finishEnd },
    bike: { yaw: [0.02, 0.0], idleYaw: 0.025, idleSpeed: 0.3, explodePeak: 0 },
    lights: { key: 122, rim: 48, fill: 10, ambient: 0.1 },
    effects: { bloom: 0.62, headlight: 1, dust: 0.68 },
  },
  {
    id: 'engine',
    index: '04',
    label: 'Engine',
    heightVh: 185,
    holdAt: 0.82,
    fadeAt: 0.88,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.finishEnd, to: CAMERA_KEYS.engineEnd },
    bike: { yaw: [0.0, -0.04], idleYaw: 0.03, idleSpeed: 0.3, explodePeak: 0.95 },
    lights: { key: 58, rim: 88, fill: 22, ambient: 0.14 },
    effects: { bloom: 0.52, headlight: 1, dust: 0.2 },
  },
  {
    id: 'ride',
    index: '05',
    label: 'Ride',
    heightVh: 170,
    holdAt: 0.6,
    fadeAt: 0.86,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.engineEnd, to: CAMERA_KEYS.rideEnd },
    bike: { yaw: [-0.04, 0.0], idleYaw: 0.06, idleSpeed: 0.45, explodePeak: 0 },
    lights: { key: 48, rim: 122, fill: 10, ambient: 0.12 },
    effects: { bloom: 0.72, headlight: 1, dust: 0.95 },
  },
  {
    id: 'configure',
    index: '06',
    label: 'Configure',
    heightVh: 120,
    holdAt: 1,
    fadeAt: 1,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.rideEnd, to: CAMERA_KEYS.configureEnd },
    bike: { yaw: [0.0, -0.06], idleYaw: 0.13, idleSpeed: 0.4, explodePeak: 0 },
    lights: { key: 68, rim: 95, fill: 18, ambient: 0.16 },
    effects: { bloom: 0.52, headlight: 1, dust: 0.2 },
  },
  {
    id: 'specs',
    index: '07',
    label: 'Specs',
    heightVh: 125,
    holdAt: 0.8,
    fadeAt: 1,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.configureEnd, to: CAMERA_KEYS.specsEnd },
    bike: { yaw: [-0.06, -0.2], idleYaw: 0.08, idleSpeed: 0.35, explodePeak: 0 },
    lights: { key: 36, rim: 78, fill: 8, ambient: 0.11 },
    effects: { bloom: 0.46, headlight: 0.85, dust: 0.15 },
  },
  {
    id: 'gallery',
    index: '08',
    label: 'Gallery',
    heightVh: 330,
    holdAt: 1,
    fadeAt: 1,
    canvasVisible: false,
    camera: { from: CAMERA_KEYS.specsEnd, to: CAMERA_KEYS.bookStart },
    bike: { yaw: [-0.2, 0.05], idleYaw: 0.1, idleSpeed: 0.35, explodePeak: 0 },
    lights: { key: 58, rim: 95, fill: 14, ambient: 0.16 },
    effects: { bloom: 0.5, headlight: 1, dust: 0.25 },
  },
  {
    id: 'book',
    index: '09',
    label: 'Test Ride',
    heightVh: 115,
    holdAt: 1,
    fadeAt: 1,
    canvasVisible: true,
    camera: { from: CAMERA_KEYS.bookStart, to: CAMERA_KEYS.bookStart },
    bike: { yaw: [0.05, 0.05], idleYaw: 0.34, idleSpeed: 0.36, explodePeak: 0 },
    lights: { key: 68, rim: 95, fill: 16, ambient: 0.16 },
    effects: { bloom: 0.56, headlight: 1, dust: 0.3 },
  },
] as const;

export const SECTION_BY_ID = Object.fromEntries(
  SCENE_SECTIONS.map((section) => [section.id, section]),
) as Record<SceneSectionId, SceneSection>;

export const SCENE_SECTION_IDS = SCENE_SECTIONS.map((s) => s.id);

/** Sections where the 3D stage is visible and Free Look can be enabled. */
export const FREE_LOOK_SECTIONS: readonly SceneSectionId[] = [
  'hero',
  'design',
  'finish',
  'engine',
  'ride',
  'configure',
  'specs',
  'book',
];

/** Pixels per second used by Lenis when scrolling to an anchor. */
export const SCROLL_DURATION = 1.6;
