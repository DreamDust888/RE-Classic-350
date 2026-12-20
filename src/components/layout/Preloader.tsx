'use client';

/**
 * Preloader —
 * A typographic wordmark, a thin-line loader and a three-digit counter.
 *
 * Real loading progress comes from drei's useProgress (GLB + HDRI). The counter
 * eases toward the real progress, never reaches 100 until the scene has resolved
 * (or fallen back), and stays up for a minimum of ~2.2 s so the intro reads well.
 */

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { useExperience } from '@/store/useExperience';

const MIN_SHOW_MS = 2250;
const SAFETY_MS = 14000;

const EASE_EXIT = [0.76, 0, 0.24, 1] as const;

export function Preloader() {
  const { progress } = useProgress();
  const sceneLoaded = useExperience((state) => state.sceneLoaded);
  const sceneFallback = useExperience((state) => state.sceneFallback);
  const reducedMotion = usePrefersReducedMotion();

  const [display, setDisplay] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const [minDone, setMinDone] = useState(false);

  /* Latest values for the rAF loop. */
  const valueRef = useRef(0);
  const targetRef = useRef(0);
  const minRef = useRef(false);
  const loadedRef = useRef(false);
  const fallbackRef = useRef(false);
  const doneRef = useRef(false);
  const exitingRef = useRef(false);
  const reduceRef = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    valueRef.current = 100;
    setDisplay(100);
    const reduced = reduceRef.current;
    setExiting(true);
    exitingRef.current = true;
    // Unlock scrolling and start the hero reveal while the curtain lifts.
    const state = useExperience.getState();
    window.setTimeout(() => state.act(true), reduced ? 0 : 120);
    exitTimer.current = setTimeout(() => setGone(true), reduced ? 60 : 980);
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  /* Keep refs in sync with the latest render. */
  targetRef.current = sceneLoaded || sceneFallback ? 100 : Math.max(6, Math.min(progress, 92));
  minRef.current = minDone;
  loadedRef.current = sceneLoaded;
  fallbackRef.current = sceneFallback;
  reduceRef.current = reducedMotion;

  /* Minimum show time + safety net. */
  useEffect(() => {
    const minTimer = setTimeout(() => setMinDone(true), reducedMotion ? 900 : MIN_SHOW_MS);
    const safetyTimer = setTimeout(() => {
      const state = useExperience.getState();
      if (!state.sceneLoaded) state.setSceneFallback();
    }, SAFETY_MS);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(safetyTimer);
      if (exitTimer.current) clearTimeout(exitTimer.current);
    };
  }, [reducedMotion]);

  /* Counter loop: eases toward the target, finishes when everything is ready. */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!doneRef.current) {
        const target = targetRef.current;
        if (valueRef.current < target) {
          const speed = target >= 100 ? 2.8 : 3.8;
          const eased = (target - valueRef.current) * (1 - Math.exp(-speed * dt));
          // Always make forward progress, even when the target is far away.
          valueRef.current = Math.min(target, valueRef.current + Math.max(eased, 7 * dt));
        }

        const andReady = loadedRef.current || fallbackRef.current;
        if (valueRef.current >= 99.4 && andReady && minRef.current) {
          finishRef.current();
        } else if (reduceRef.current) {
          // No eased counter needed for reduced motion: jump to the real value.
          valueRef.current = target;
          if (andReady && minRef.current) finishRef.current();
        }

        const shown = Math.min(100, Math.floor(valueRef.current + 0.0001));
        setDisplay((previous) => (previous === shown ? previous : shown));
      }

      // Stop the loop once finish() has run; nothing left to animate.
      if (!doneRef.current) raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;

  const counter = String(display).padStart(3, '0');
  const fraction = Math.min(1, Math.max(0, display / 100));

  return (
    <motion.div
      className="fixed inset-0 z-[100] overflow-hidden bg-[#070708] text-bone"
      role="status"
      aria-live="polite"
      aria-label={`Loading Classic 350 Stealth experience. ${display} percent.`}
      initial={false}
      animate={exiting ? { y: '-100%' } : { y: '0%' }}
      transition={{ duration: reducedMotion ? 0 : 0.95, ease: EASE_EXIT }}
      style={{ pointerEvents: exiting ? 'none' : 'auto', willChange: 'transform' }}
    >
      {/* Ambient background glow that echoes the hero lighting. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 62% 42%, rgba(176,141,87,0.16) 0%, transparent 65%), radial-gradient(ellipse 50% 50% at 20% 85%, rgba(70,90,120,0.12) 0%, transparent 70%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-copper/60" />

      <motion.div
        className="relative flex min-h-[100svh] flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 md:px-12 md:py-10"
        animate={exiting ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45, ease: EASE_EXIT }}
      >
        {/* Top meta row */}
        <div className="flex items-start justify-between gap-4">
          <span className="eyebrow !text-bone/55">Concept experience</span>
          <span className="eyebrow text-right !text-bone/55">MMXXVI · Stealth Edition</span>
        </div>

        {/* Wordmark */}
        <div className="flex flex-col items-center text-center">
          <span className="eyebrow mb-5 !text-copper sm:mb-7">Est. 1901 · Made like a gun</span>
          <h1 className="preloader-wordmark text-bone" aria-label="Royal Enfield">
            <span aria-hidden="true">Royal Enfield</span>
          </h1>
          <div className="mt-5 flex items-center gap-4 sm:mt-7" aria-hidden="true">
            <span className="h-px w-8 bg-copper/50 sm:w-16" />
            <span className="font-sans text-[0.62rem] font-medium uppercase tracking-[0.32em] text-bone/70 sm:text-[0.72rem]">
              Classic 350 — Stealth Black
            </span>
            <span className="h-px w-8 bg-copper/50 sm:w-16" />
          </div>
        </div>

        {/* Progress block */}
        <div className="w-full">
          <div className="mb-6 flex items-end justify-between gap-6 sm:mb-8">
            <div className="pb-1 sm:pb-2">
              <p className="font-sans text-[0.66rem] font-medium uppercase tracking-[0.28em] text-bone/65">
                {exiting ? 'Ready' : 'Preparing the machine'}
              </p>
              <p className="mt-2 hidden font-sans text-[0.62rem] uppercase tracking-[0.24em] text-steel sm:block">
                349 cc · J-series · Matte finish
              </p>
            </div>
            <div className="flex items-baseline gap-2" aria-hidden="true">
              <span className="preloader-count text-bone">{counter}</span>
              <span className="font-sans text-[0.68rem] font-medium tracking-[0.2em] text-steel">/ 100</span>
            </div>
          </div>

          {/* Thin-line loader */}
          <div className="relative h-px w-full overflow-hidden bg-white/12" role="presentation">
            <div
              className="absolute inset-y-0 left-0 bg-copper"
              style={{ width: '100%', transform: `scaleX(${fraction})`, transformOrigin: 'left center', transition: 'transform 90ms linear' }}
            />
            <div className="absolute right-0 top-0 h-px w-10 bg-copper-bright/80" aria-hidden="true" />
          </div>
          <div className="mt-3 flex justify-between font-sans text-[0.56rem] uppercase tracking-[0.26em] text-steel/70" aria-hidden="true">
            <span>Studio light</span>
            <span>Classic 350 geometry</span>
            <span>Matte black</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Preloader;
