/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PART EXPLORER + MODIFICATIONS — config for tap-to-zoom on the bike.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Every tappable part of the 3D bike has:
 *    • copy + quick facts shown in the part panel
 *    • a camera focus pose (position / target / fov) the camera flies to
 *    • a list of modifications the part supports (see PART_MODIFIERS)
 *
 *  Coordinates are metres in bike space: the bike faces +Z, stands on y = 0,
 *  the rider's right side (exhaust side) is -X.
 */

import type { Vec3 } from './timeline';
import type { MirrorStyle, SeatStyle, WheelStyle } from './bike';

export type PartId = 'tank' | 'engine' | 'exhaust' | 'seat' | 'wheels' | 'headlamp' | 'handlebar';

export type PaintStyle = 'stealth' | 'marsh' | 'halcyon' | 'gunmetal';
export type ExhaustStyle = 'matte' | 'chrome' | 'brass';
export type EngineFinish = 'black' | 'gunmetal' | 'alloy';
export type LampStyle = 'warm' | 'cool';

export interface PartOption<T extends string> {
  id: T;
  label: string;
  detail: string;
  swatch: string;
}

export const PAINT_OPTIONS: PartOption<PaintStyle>[] = [
  { id: 'stealth', label: 'Stealth Black', detail: 'Matte, low-gloss coat', swatch: '#0d0d0f' },
  { id: 'gunmetal', label: 'Gunmetal Grey', detail: 'Satin metallic flake', swatch: '#3a3d42' },
  { id: 'halcyon', label: 'Halcyon Green', detail: 'Deep matte green', swatch: '#2f3a33' },
  { id: 'marsh', label: 'Marsh Grey', detail: 'Warm matte sand', swatch: '#6a655c' },
];

export const EXHAUST_OPTIONS: PartOption<ExhaustStyle>[] = [
  { id: 'matte', label: 'Matte Black', detail: 'Stealth factory finish', swatch: '#141416' },
  { id: 'chrome', label: 'Bright Chrome', detail: 'Classic mirror polish', swatch: '#c8c8c4' },
  { id: 'brass', label: 'Brushed Brass', detail: 'Concept warm metal', swatch: '#b08d57' },
];

export const ENGINE_OPTIONS: PartOption<EngineFinish>[] = [
  { id: 'black', label: 'Blacked Out', detail: 'Stealth castings', swatch: '#111113' },
  { id: 'gunmetal', label: 'Gunmetal', detail: 'Brushed metal castings', swatch: '#5a5b5e' },
  { id: 'alloy', label: 'Polished Alloy', detail: 'Bright classic finish', swatch: '#a2a4a6' },
];

export const LAMP_OPTIONS: PartOption<LampStyle>[] = [
  { id: 'warm', label: 'Warm Halogen', detail: '2700 K classic glow', swatch: '#ffc98a' },
  { id: 'cool', label: 'Cool LED', detail: '6000 K white beam', swatch: '#eaf2ff' },
];

export const PAINT_PRESETS: Record<PaintStyle, { color: string; roughness: number; metalness: number; clearcoat: number }> = {
  stealth: { color: '#0c0c0e', roughness: 0.52, metalness: 0.32, clearcoat: 0.16 },
  gunmetal: { color: '#3a3d42', roughness: 0.4, metalness: 0.72, clearcoat: 0.32 },
  halcyon: { color: '#2f3a33', roughness: 0.5, metalness: 0.34, clearcoat: 0.2 },
  marsh: { color: '#6a655c', roughness: 0.6, metalness: 0.22, clearcoat: 0.08 },
};

export const EXHAUST_PRESETS: Record<ExhaustStyle, { color: string; roughness: number; metalness: number }> = {
  matte: { color: '#131315', roughness: 0.62, metalness: 0.5 },
  chrome: { color: '#c9c9c5', roughness: 0.1, metalness: 1 },
  brass: { color: '#b08d57', roughness: 0.3, metalness: 0.96 },
};

export const ENGINE_PRESETS: Record<EngineFinish, { color: string; roughness: number; metalness: number }> = {
  black: { color: '#101012', roughness: 0.55, metalness: 0.55 },
  gunmetal: { color: '#5a5b5e', roughness: 0.36, metalness: 0.9 },
  alloy: { color: '#a2a4a6', roughness: 0.2, metalness: 1 },
};

export const LAMP_PRESETS: Record<LampStyle, { color: string; emissive: string }> = {
  warm: { color: '#ffc98a', emissive: '#ffb866' },
  cool: { color: '#eaf2ff', emissive: '#dbe9ff' },
};

/* ── Modifiers each part exposes in the panel ─────────────────────────────── */

export type PartModifier = 'paint' | 'exhaust' | 'engine' | 'seat' | 'wheels' | 'lamp' | 'mirrors';

export const PART_MODIFIERS: Record<PartId, PartModifier[]> = {
  tank: ['paint'],
  engine: ['engine'],
  exhaust: ['exhaust'],
  seat: ['seat'],
  wheels: ['wheels'],
  headlamp: ['lamp'],
  handlebar: ['mirrors'],
};

export interface PartInfo {
  id: PartId;
  name: string;
  kicker: string;
  copy: string;
  facts: string[];
  /** Where the camera flies when this part is tapped. */
  focus: { position: Vec3; target: Vec3; fov: number };
}

export const PARTS: PartInfo[] = [
  {
    id: 'tank',
    name: 'Teardrop Tank',
    kicker: 'Bodywork · 13 litres',
    copy: 'The shape that defines the Classic. Broad at the shoulders, drawn down to a narrow knee cut, and finished in a low-gloss hand-sprayed coat.',
    facts: ['13 litre steel tank', 'Knee-cut teardrop profile', 'Brass tank badge'],
    focus: { position: [-1.72, 1.14, 0.92], target: [0, 0.82, 0.16], fov: 26 },
  },
  {
    id: 'engine',
    name: 'J-Series Engine',
    kicker: 'Heart · 349 cc',
    copy: 'An air-oil cooled single with tall cooling fins and a long-stroke bore. It makes its torque low and holds it there — that is the thump.',
    facts: ['349 cc, air-oil cooled', '20.2 bhp @ 6,100 rpm', '27 Nm @ 4,000 rpm'],
    focus: { position: [-1.5, 0.72, 0.83], target: [0, 0.45, 0.09], fov: 28 },
  },
  {
    id: 'exhaust',
    name: 'Exhaust',
    kicker: 'Breath · Twin-pipe',
    copy: 'A long header sweeps down from the head into a straight-cut muffler along the right side. The note is low, even and unhurried.',
    facts: ['Steel header + long muffler', 'Right-side exit', 'Heat shield included'],
    focus: { position: [-1.82, 0.52, 0.62], target: [-0.17, 0.24, 0.0], fov: 30 },
  },
  {
    id: 'seat',
    name: 'Twin Seat',
    kicker: 'Comfort · Dual saddle',
    copy: 'A wide rider saddle, foam-filled and wrapped in grained leather. Long rides stay calm.',
    facts: ['805 mm seat height', 'Deep foam saddle', 'Grained leather finish'],
    focus: { position: [-1.65, 1.24, -0.37], target: [0, 0.76, -0.25], fov: 27 },
  },
  {
    id: 'wheels',
    name: 'Wheels',
    kicker: 'Grip · 19-inch front',
    copy: 'A tall 19-inch front wheel rolls over broken roads and steadies the steering. The machined alloy pair comes in silver, matte black or brushed brass.',
    facts: ['19" front · 18" rear', 'Machined alloy wheels', 'Front disc brake'],
    focus: { position: [-1.52, 0.52, 1.67], target: [0, 0.3, 0.71], fov: 30 },
  },
  {
    id: 'headlamp',
    name: 'Round Headlamp',
    kicker: 'Face · Signature ring',
    copy: 'A deep round lamp in a bright bezel. It is the first thing you see in a mirror and the last thing a rider ahead forgets.',
    facts: ['Round lamp, chrome bezel', 'Warm halogen / cool LED', 'Sealed glass lens'],
    focus: { position: [-1.02, 1.1, 1.6], target: [0, 0.94, 0.54], fov: 27 },
  },
  {
    id: 'handlebar',
    name: 'Bars & Mirrors',
    kicker: 'Control · Wide bar',
    copy: 'A wide, gently swept bar gives an upright ride. Round mirrors come in chrome as standard; brushed brass or matte black is the custom touch.',
    facts: ['Wide swept handlebar', 'Round mirrors, three finishes', 'Upright riding position'],
    focus: { position: [-1.25, 1.36, 1.0], target: [0, 1.08, 0.4], fov: 28 },
  },
];

export const PART_BY_ID = Object.fromEntries(PARTS.map((part) => [part.id, part])) as Record<PartId, PartInfo>;

/** Part ids that carry a given modifier. */
export const PART_FOR_MODIFIER: Record<PartModifier, PartId> = {
  paint: 'tank',
  exhaust: 'exhaust',
  engine: 'engine',
  seat: 'seat',
  wheels: 'wheels',
  lamp: 'headlamp',
  mirrors: 'handlebar',
};

export type { MirrorStyle, SeatStyle, WheelStyle };
