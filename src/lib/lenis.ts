/** Smooth-scroll helpers shared by the Lenis provider, nav and CTAs. */

import type Lenis from 'lenis';
import { SCROLL_DURATION } from '@/config/timeline';

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function getLenisInstance(): Lenis | null {
  return lenisInstance;
}

/** Start or stop Lenis (used by the preloader and menu scroll locks). */
export function syncLenis(playing: boolean): void {
  if (!lenisInstance) return;
  if (playing) lenisInstance.start();
  else lenisInstance.stop();
}

/**
 * Scroll to a section by DOM id with Lenis, or fall back to native scrolling
 * when Lenis is not active (reduced motion, or before hydration).
 */
export function scrollToId(id: string, options: { immediate?: boolean } = {}): void {
  if (typeof document === 'undefined') return;
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenisInstance && !prefersReduced && !options.immediate) {
    lenisInstance.scrollTo(target, {
      duration: SCROLL_DURATION,
      easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      // Land a hair inside the section so the ScrollTrigger 'top top' start
      // (and the active nav state) always fires at exact section boundaries.
      offset: 2,
    });
    return;
  }

  target.scrollIntoView({
    behavior: prefersReduced || options.immediate ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function scrollToTop(options: { immediate?: boolean } = {}): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenisInstance && !prefersReduced && !options.immediate) {
    lenisInstance.scrollTo(0, { duration: 1.8 });
    return;
  }
  window.scrollTo({ top: 0, behavior: prefersReduced || options.immediate ? 'auto' : 'smooth' });
}
