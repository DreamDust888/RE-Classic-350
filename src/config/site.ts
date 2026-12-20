/**
 * Site content that is edited often: navigation, hotspots, specs, gallery copy.
 */

export const SITE = {
  name: 'Classic 350 — Stealth Black',
  shortName: 'Classic 350',
  brandWordmark: 'ROYAL ENFIELD',
  tagline: 'Stealth. Pure. Timeless.',
  description:
    'A cinematic 3D launch experience for the Royal Enfield Classic 350 in matte Stealth Black. Explore the design, finish, engine and ride, configure accessories, and book a test ride.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://classic350-stealth.example.com',
  phone: '+91 1800 210 0007',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/royalenfield/', icon: 'instagram' as const },
    { label: 'YouTube', href: 'https://www.youtube.com/@RoyalEnfield', icon: 'youtube' as const },
    { label: 'X', href: 'https://x.com/royalenfield', icon: 'x' as const },
  ],
} as const;

export const NAV_LINKS = [
  { label: 'Design', href: 'design' },
  { label: 'Engine', href: 'engine' },
  { label: 'Configure', href: 'configure' },
  { label: 'Specs', href: 'specs' },
  { label: 'Gallery', href: 'gallery' },
] as const;

/* ── Design hotspots ──────────────────────────────────────────────────────── */

export interface Hotspot {
  id: string;
  title: string;
  kicker: string;
  copy: string;
  /**
   * Dot centre as a percentage of the sticky viewport (x from left, y from
   * top). These are tuned to the design camera pose in config/timeline.ts
   * (CAMERA_KEYS.designEnd): if you reframe that camera, retune these.
   */
  x: number;
  y: number;
  /** Dot centre on screens below lg (the camera pulls back and recentres). */
  xMobile: number;
  yMobile: number;
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: 'tank',
    title: 'Teardrop tank',
    kicker: '13 litres',
    copy: 'The silhouette that started it all. Sculpted shoulders, a low-gloss matte coat and hand-finished pinstripes.',
    x: 48.6,
    y: 47.4,
    xMobile: 53.9,
    yMobile: 50,
  },
  {
    id: 'tripper',
    title: 'Tripper pod',
    kicker: 'Turn-by-turn',
    copy: 'A compass-style navigation pod sits above the bars. Simple arrows. No screen to distract you.',
    x: 54.4,
    y: 36.2,
    xMobile: 60.9,
    yMobile: 48.1,
  },
  {
    id: 'headlamp',
    title: 'Round headlamp',
    kicker: 'Signature ring',
    copy: 'A round lamp in a deep chrome bezel. Warm light, a crisp cut-off and an unmistakable face.',
    x: 62.7,
    y: 40.8,
    xMobile: 67.5,
    yMobile: 49,
  },
  {
    id: 'fender',
    title: 'Rear fender',
    kicker: '18-inch rear',
    copy: 'A long sculpted mudguard frames the rear wheel and keeps the tail low, calm and planted.',
    x: 33.8,
    y: 57.3,
    xMobile: 20.8,
    yMobile: 52.9,
  },
];

/* ── Matte finish metrics ─────────────────────────────────────────────────── */

export const FINISH_METRICS = [
  { label: 'Gloss', value: 12 },
  { label: 'Depth', value: 88 },
  { label: 'Light absorbed', value: 74 },
] as const;

/* ── Engine stats ─────────────────────────────────────────────────────────── */

export interface EngineStat {
  id: string;
  value: number;
  decimals: number;
  unit: string;
  label: string;
  detail: string;
}

export const ENGINE_STATS: EngineStat[] = [
  {
    id: 'power',
    value: 20.2,
    decimals: 1,
    unit: 'bhp',
    label: 'Maximum power',
    detail: '@ 6,100 rpm',
  },
  {
    id: 'torque',
    value: 27,
    decimals: 0,
    unit: 'Nm',
    label: 'Peak torque',
    detail: '@ 4,000 rpm',
  },
  {
    id: 'mileage',
    value: 36.3,
    decimals: 1,
    unit: 'km/l',
    label: 'Mileage',
    detail: 'AISI certified',
  },
];

/* ── Ride section ─────────────────────────────────────────────────────────── */

export const RIDE_MARQUEE = ['FEEL THE THUMP', 'CHASE THE HORIZON', 'OWN THE ROAD'] as const;

/* ── Specs ────────────────────────────────────────────────────────────────── */

export interface SpecRow {
  label: string;
  value: string;
  /** Optional short highlight used for the accent dot. */
  accent?: boolean;
}

export const SPEC_ROWS: SpecRow[] = [
  { label: 'Engine', value: '349 cc, air-oil cooled, single cylinder, J-series', accent: true },
  { label: 'Power', value: '20.2 bhp @ 6,100 rpm' },
  { label: 'Torque', value: '27 Nm @ 4,000 rpm', accent: true },
  { label: 'Gearbox', value: '5-speed, constant mesh' },
  { label: 'Brakes', value: '300 mm front disc · 270 mm rear disc · dual-channel ABS' },
  { label: 'Weight', value: '195 kg kerb (spoke wheels)' },
  { label: 'Fuel tank', value: '13 litres' },
  { label: 'Seat height', value: '805 mm' },
  { label: 'Ground clearance', value: '170 mm' },
  { label: 'Suspension', value: '41 mm telescopic fork · twin shock absorbers' },
  { label: 'Mileage', value: '36.3 km/l (AISI certified)', accent: true },
];

/* ── Gallery ──────────────────────────────────────────────────────────────── */

export interface GalleryItem {
  src: string;
  alt: string;
  index: string;
  title: string;
  kicker: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: '/images/gallery-1.jpg',
    alt: 'Matte black classic motorcycle fuel tank and round headlamp under a warm garage light.',
    index: '01',
    title: 'The Teardrop',
    kicker: 'Form',
  },
  {
    src: '/images/gallery-2.jpg',
    alt: 'Close-up of a dark motorcycle engine with brushed metal cooling fins and a brass detail.',
    index: '02',
    title: 'The Thump',
    kicker: 'Heart',
  },
  {
    src: '/images/gallery-3.jpg',
    alt: 'Detail of a brass-rimmed round headlamp glowing on a matte black motorcycle in a dark studio.',
    index: '03',
    title: 'First Light',
    kicker: 'Face',
  },
  {
    src: '/images/gallery-4.jpg',
    alt: 'Matte black motorcycle on a wet road at dusk with distant lights and mist.',
    index: '04',
    title: 'After Hours',
    kicker: 'Ride',
  },
  {
    src: '/images/gallery-5.jpg',
    alt: 'Profile of a black classic motorcycle in a concrete garage with a soft copper rim light.',
    index: '05',
    title: 'Still Stealth',
    kicker: 'Icon',
  },
];

/* ── Test ride form ───────────────────────────────────────────────────────── */

export const TEST_RIDE_CITIES = [
  'Bengaluru',
  'Chennai',
  'Delhi',
  'Hyderabad',
  'Jaipur',
  'Kochi',
  'Kolkata',
  'Mumbai',
  'Pune',
] as const;

export const TEST_RIDE_PERKS = [
  'Free 20-minute ride',
  'Valid licence required',
  'No card needed',
] as const;
