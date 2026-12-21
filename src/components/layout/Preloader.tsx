'use client';

/**
 * Preloader —
 * A cinematic midnight-reveal handoff.
 *
 *  • Masked, staggered letter entrance for ROYAL ENFIELD.
 *  • Thin brass hairline progress sweep + mono counter (real GLB/HDRI progress).
 *  • Split obsidian panels part vertically (~1.05 s) while the content fades,
 *    opening straight onto the hero shot as the headlamp flickers on
 *    (store.act(true) restarts the ignition + bloom exhale).
 *  • Minimum show time ~1.2 s. Reduced motion: instant, no transforms.
 */

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { useExperience } from '@/store/useExperience';

const MIN_SHOW_MS = 1200;
const SAFETY_MS = 14000;
const BRAND = 'ROYAL ENFIELD';

const EASE_EXIT = [0.76, 0, 0.24, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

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
  const reduceRef = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    valueRef.current = 100;
    setDisplay(100);
    const reduced = reduceRef.current;
    setExiting(true);
    // Unlock scrolling, start the hero reveal and restart the headlamp
    // ignition while the obsidian panels part.
    const state = useExperience.getState();
    window.setTimeout(() => state.act(true), reduced ? 0 : 140);
    exitTimer.current = setTimeout(() => setGone(true), reduced ? 40 : 1180);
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
    const minTimer = setTimeout(() => setMinDone(true), reducedMotion ? 450 : MIN_SHOW_MS);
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
      className="fixed inset-0 z-[100] overflow-hidden text-bone"
      role="status"
      aria-live="polite"
      aria-label={`Loading Classic 350 Stealth experience. ${display} percent.`}
      style={{ pointerEvents: exiting ? 'none' : 'auto' }}
    >
      {/* Obsidian split panels: part vertically to reveal the hero shot. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-0 h-[50.5%] bg-[#070709]"
        initial={false}
        animate={exiting ? { y: reducedMotion ? '0%' : '-102%' } : { y: '0%' }}
        transition={{ duration: reducedMotion ? 0 : 1.05, ease: EASE_EXIT }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 70% at 65% 100%, rgba(176,141,87,0.14) 0%, transparent 70%)',
          }}
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-0 h-[50.5%] bg-[#070709]"
        initial={false}
        animate={exiting ? { y: reducedMotion ? '0%' : '102%' } : { y: '0%' }}
        transition={{ duration: reducedMotion ? 0 : 1.05, ease: EASE_EXIT }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 50% 60% at 22% 0%, rgba(120,150,200,0.09) 0%, transparent 72%)',
          }}
        />
      </motion.div>

      {/* Brass seam between the two panels. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 z-[2] h-px bg-gradient-to-r from-transparent via-copper-bright/70 to-transparent"
        initial={false}
        animate={exiting ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Content layer */}
      <motion.div
        className="relative z-10 flex min-h-[100svh] flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 md:px-12 md:py-10"
        initial={false}
        animate={exiting ? { opacity: 0, y: reducedMotion ? 0 : -22 } : { opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.42, ease: EASE_EXIT }}
      >
        {/* Top meta row */}
        <div className="flex items-start justify-between gap-4">
          <span className="eyebrow !text-bone/55">Concept experience</span>
          <span className="eyebrow text-right !text-bone/55">MMXXVI · Stealth Edition</span>
        </div>

        {/* Wordmark with staggered masked letters */}
        <div className="flex flex-col items-center text-center">
          <span className="font-editorial mb-4 text-[1.05rem] text-copper-bright/90 sm:mb-6 sm:text-[1.3rem]">
            Est. 1901 · Made like a gun
          </span>
          <h1 className="preloader-wordmark text-bone" aria-label="Royal Enfield">
            {BRAND.split('').map((letter, index) => (
              <span key={`${letter}-${index}`} className="preloader-letter" aria-hidden="true">
                <motion.span
                  initial={reducedMotion ? false : { y: '112%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.85, delay: 0.06 + index * 0.032, ease: EASE_OUT }
                  }
                >
                  {letter === ' ' ? '\u00A0' : letter}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="font-editorial mt-4 text-[1.1rem] text-bone/70 sm:mt-5 sm:text-[1.35rem]"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.8, delay: 0.55, ease: EASE_OUT }}
          >
            Classic 350 — Stealth Black
          </motion.p>
        </div>

        {/* Progress block */}
        <div className="w-full">
          <div className="mb-5 flex items-end justify-between gap-6 sm:mb-6">
            <div className="pb-1">
              <p className="readout text-[0.6rem] uppercase tracking-[0.28em] text-bone/65">
                {exiting ? 'Ready' : 'Preparing the machine'}
              </p>
              <p className="readout mt-2 hidden text-[0.56rem] uppercase tracking-[0.24em] text-steel sm:block">
                349 cc · J-series · Matte finish
              </p>
            </div>
            <div className="flex items-baseline gap-2" aria-hidden="true">
              <span className="preloader-count text-bone">{counter}</span>
              <span className="readout text-[0.62rem] tracking-[0.2em] text-steel">/ 100</span>
            </div>
          </div>

          {/* Thin brass hairline sweep */}
          <div className="relative h-px w-full overflow-hidden bg-white/10" role="presentation">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-copper-dim via-copper to-copper-bright"
              style={{
                width: '100%',
                transform: `scaleX(${fraction})`,
                transformOrigin: 'left center',
                transition: 'transform 110ms linear',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper-bright shadow-[0_0_12px_2px_rgba(210,176,124,0.55)]"
              style={{ left: `${fraction * 100}%`, opacity: exiting ? 0 : 1, transition: 'left 110ms linear' }}
            />
          </div>
          <div className="readout mt-3 flex justify-between text-[0.5rem] uppercase tracking-[0.26em] text-steel/70" aria-hidden="true">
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
