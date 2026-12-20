'use client';

/**
 * Lenis smooth scrolling wired into GSAP ScrollTrigger.
 *
 * • Lenis drives native scroll, so ScrollTrigger, anchors and refresh all work.
 * • Scrolling is stopped while the preloader is up and while the mobile menu
 *   is open. Elements with [data-lenis-prevent] keep their own native scroll.
 * • Disabled entirely for prefers-reduced-motion.
 */

import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { setLenisInstance, syncLenis } from '@/lib/lenis';
import { useExperience } from '@/store/useExperience';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const ready = useExperience((state) => state.ready);
  const menuOpen = useExperience((state) => state.menuOpen);

  /* Create / destroy Lenis. */
  useEffect(() => {
    if (reducedMotion) {
      setLenisInstance(null);
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      syncTouch: false,
      // Let forms and the mobile menu scroll natively.
      prevent: (node) => node.hasAttribute('data-lenis-prevent'),
    });
    setLenisInstance(lenis);

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Start locked unless the experience is already marked ready.
    if (useExperience.getState().ready) lenis.start();
    else lenis.stop();

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      window.removeEventListener('load', refresh);
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenisInstance(null);
    };
  }, [reducedMotion]);

  /* Lock during preloader and while the menu is open. */
  useEffect(() => {
    if (reducedMotion) {
      // No Lenis: lock the document directly.
      document.documentElement.style.overflow = ready && !menuOpen ? '' : 'hidden';
      return () => {
        document.documentElement.style.overflow = '';
      };
    }
    // Effects run in order, so the Lenis instance exists by the time this runs.
    syncLenis(ready && !menuOpen);
  }, [ready, menuOpen, reducedMotion]);

  return <>{children}</>;
}

export default SmoothScrollProvider;
