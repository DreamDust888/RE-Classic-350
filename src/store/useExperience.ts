'use client';

/**
 * UI + 3D shared state (Zustand). High-frequency scroll values live in
 * lib/scrollState.ts instead, so this store only changes on real UI events.
 */

import { create } from 'zustand';
import { FREE_LOOK_SECTIONS, type SceneSectionId } from '@/config/timeline';
import type { MirrorStyle, SeatStyle, WheelStyle } from '@/config/bike';
import type { EngineFinish, ExhaustStyle, LampStyle, PaintStyle, PartId } from '@/config/parts';

export type ActiveSection = SceneSectionId | 'footer';

interface ExperienceStore {
  /* Loading / scene lifecycle */
  ready: boolean;
  sceneLoaded: boolean;
  sceneFallback: boolean;
  act: (ready: boolean) => void;
  setSceneLoaded: () => void;
  setSceneFallback: () => void;

  /* Navigation */
  activeSection: ActiveSection;
  setActiveSection: (section: ActiveSection) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;

  /* Interaction */
  freeLook: boolean;
  setFreeLook: (on: boolean) => void;
  toggleFreeLook: () => void;

  /* Configurator */
  headlightOn: boolean;
  toggleHeadlight: () => void;
  wheel: WheelStyle;
  seat: SeatStyle;
  mirrors: MirrorStyle;
  paint: PaintStyle;
  exhaust: ExhaustStyle;
  engine: EngineFinish;
  lamp: LampStyle;
  setWheel: (wheel: WheelStyle) => void;
  setSeat: (seat: SeatStyle) => void;
  setMirrors: (mirrors: MirrorStyle) => void;
  setPaint: (paint: PaintStyle) => void;
  setExhaust: (exhaust: ExhaustStyle) => void;
  setEngine: (engine: EngineFinish) => void;
  setLamp: (lamp: LampStyle) => void;

  /* Part explorer: tapped 3D part (null = none) */
  selectedPart: PartId | null;
  setSelectedPart: (part: PartId | null) => void;

  /* Sound */
  soundOn: boolean;
  toggleSound: () => void;

  /**
   * performance.now() timestamp of the last ignition (load or headlight ON).
   * The 3D scene uses it to play a short headlight flicker.
   */
  igniteAt: number;
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}

export const useExperience = create<ExperienceStore>()((set, get) => ({
  ready: false,
  sceneLoaded: false,
  sceneFallback: false,
  act: (ready) =>
    set((state) => {
      if (state.ready === ready) return state;
      // Restart the headlight flicker when the preloader lifts.
      return ready ? { ready: true, igniteAt: nowMs() } : { ready: false };
    }),

  setSceneLoaded: () =>
    set((state) => (state.sceneLoaded ? state : { sceneLoaded: true })),

  setSceneFallback: () =>
    set((state) => (state.sceneFallback ? state : { sceneFallback: true })),

  activeSection: 'hero',
  setActiveSection: (section) =>
    set((state) => {
      if (state.activeSection === section) return state;
      const freeLookAllowed = FREE_LOOK_SECTIONS.includes(section as SceneSectionId);
      return {
        activeSection: section,
        selectedPart: null,
        freeLook: freeLookAllowed ? state.freeLook : false,
      };
    }),

  menuOpen: false,
  setMenuOpen: (open) => set({ menuOpen: open }),

  freeLook: false,
  setFreeLook: (on) =>
    set((state) => {
      if (on && !FREE_LOOK_SECTIONS.includes(state.activeSection as SceneSectionId)) {
        return state;
      }
      return { freeLook: on, selectedPart: on ? null : state.selectedPart, menuOpen: on ? false : state.menuOpen };
    }),
  toggleFreeLook: () => get().setFreeLook(!get().freeLook),

  headlightOn: true,
  toggleHeadlight: () =>
    set((state) => {
      const next = !state.headlightOn;
      return { headlightOn: next, igniteAt: next ? nowMs() : state.igniteAt };
    }),

  wheel: 'silver',
  seat: 'onyx',
  mirrors: 'chrome',
  paint: 'stealth',
  exhaust: 'matte',
  engine: 'black',
  lamp: 'warm',
  setWheel: (wheel) => set({ wheel }),
  setSeat: (seat) => set({ seat }),
  setMirrors: (mirrors) => set({ mirrors }),
  setPaint: (paint) => set({ paint }),
  setExhaust: (exhaust) => set({ exhaust }),
  setEngine: (engine) => set({ engine }),
  setLamp: (lamp) => set({ lamp }),

  selectedPart: null,
  setSelectedPart: (part) =>
    set((state) => {
      if (state.selectedPart === part) return state;
      // Selecting a part leaves Free Look so the camera can fly to the part.
      return { selectedPart: part, freeLook: part ? false : state.freeLook };
    }),

  soundOn: false,
  toggleSound: () => set((state) => ({ soundOn: !state.soundOn })),

  igniteAt: 0,
}));
