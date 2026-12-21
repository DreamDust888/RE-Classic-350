'use client';

/** 01 — Hero: bike emerging from darkness, flickering lamp, oversized type
 *  with multi-plane vertical scroll parallax. */

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { scrollToId } from '@/lib/lenis';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { ArrowDown, ArrowUpRight } from '@/components/ui/Icons';

const EASE = [0.16, 1, 0.3, 1] as const;

const HERO_LINES = ['Stealth.', 'Pure.', 'Timeless.'] as const;
const HERO_LINE_CLASSES = [
  '',
  'pl-[15vw] text-copper-bright sm:pl-[20vw] lg:pl-[23vw]',
  '',
] as const;

export function HeroSection() {
  const section = SECTION_BY_ID.hero;
  const ready = useExperience((state) => state.ready);
  const reduced = usePrefersReducedMotion();
  const shown = ready || reduced;
  const sectionRef = useRef<HTMLElement>(null);

  /* Each headline plane drifts at its own speed as the hero scrolls away. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const y0 = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '-22%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-36%']);
  const x0 = useTransform(scrollYProgress, [0, 1], ['0px', '-18px']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['0px', '22px']);
  const lineY = [y0, y1, y2];
  const lineX = [x0, undefined, x2];

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-story-section="hero"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="hero-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Readability gradients over the obsidian 3D stage */}
        <div aria-hidden="true" className="hero-gradient-left pointer-events-none absolute inset-0 hidden lg:block" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,7,9,0.5) 0%, transparent 20%, transparent 55%, rgba(7,7,9,0.82) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col px-5 pb-[5.25rem] pt-24 sm:px-8 sm:pb-16 md:px-12 md:pb-12 lg:px-14">
          {/* Top meta row */}
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-copper-bright shadow-[0_0_14px_3px_rgba(210,176,124,0.65)]"
              />
              <p className="eyebrow !tracking-[0.26em] !text-bone/85">Classic 350 · Stealth Black</p>
            </div>
            <p className="readout hidden text-[0.58rem] uppercase tracking-[0.28em] text-bone/55 md:block">
              349 cc · J-series · Matte finish
            </p>
            {/* Mobile scroll cue */}
            <div className="flex flex-col items-center gap-2 md:hidden" aria-hidden="true">
              <span className="font-mono text-[0.5rem] font-medium uppercase tracking-[0.28em] text-bone/55">Scroll</span>
              <span className="hero-scroll-line !h-8" />
            </div>
          </div>

          {/* Headline + actions anchored to the bottom */}
          <div className="mt-auto">
            <h1
              id="hero-title"
              aria-label={HERO_LINES.join(' ')}
              className="display-hero select-none text-bone [text-shadow:0_18px_60px_rgba(0,0,0,0.55)]"
            >
              {HERO_LINES.map((line, index) => (
                <span key={line} className={cn('split-line', HERO_LINE_CLASSES[index])} aria-hidden="true">
                  <motion.span
                    className="block"
                    style={reduced ? undefined : { y: lineY[index], x: lineX[index] }}
                  >
                    <motion.span
                      className="block"
                      initial={reduced ? false : { y: '112%' }}
                      animate={shown ? { y: '0%' } : { y: '112%' }}
                      transition={{ duration: reduced ? 0 : 0.95, delay: reduced ? 0 : 0.1 + index * 0.11, ease: EASE }}
                    >
                      {line}
                    </motion.span>
                  </motion.span>
                </span>
              ))}
            </h1>

            <div className="mt-5 flex items-end justify-between gap-8 sm:mt-6 lg:mt-7">
              <motion.div
                className="max-w-md"
                initial={reduced ? false : { opacity: 0, y: 26 }}
                animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
                transition={{ duration: reduced ? 0 : 0.95, delay: reduced ? 0 : 0.62, ease: EASE }}
              >
                <p className="text-[0.95rem] leading-relaxed text-bone/80 sm:text-base">
                  Matte black. Raw thump.
                  <span className="hidden sm:inline">
                    <br />
                  </span>
                  <span className="sm:hidden"> </span>
                  <span className="font-editorial text-[1.2em] text-copper-bright">Unmistakably Royal Enfield.</span>
                </p>
                <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
                  <MagneticButton
                    href="#design"
                    variant="primary"
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToId('design');
                    }}
                  >
                    Explore the machine
                    <ArrowDown />
                  </MagneticButton>
                  <MagneticButton
                    href="#book"
                    variant="ghost"
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToId('book');
                    }}
                  >
                    Book a test ride
                    <ArrowUpRight />
                  </MagneticButton>
                </div>
              </motion.div>

              {/* Desktop stat + scroll cue */}
              <motion.div
                className="hidden items-end gap-7 md:flex"
                initial={reduced ? false : { opacity: 0, y: 20 }}
                animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.8, ease: EASE }}
              >
                <div className="text-right">
                  <p className="font-display text-[3.4rem] leading-[0.8] text-bone/95 lg:text-[4.2rem]">
                    349<span className="ml-1 text-[0.42em] tracking-[0.08em] text-copper-bright">CC</span>
                  </p>
                  <p className="readout mt-2 text-[0.54rem] uppercase tracking-[0.26em] text-bone/50">
                    Air-oil cooled single
                  </p>
                </div>
                <div className="hidden flex-col items-center gap-3 lg:flex" aria-hidden="true">
                  <span className="font-mono text-[0.5rem] font-medium uppercase tracking-[0.3em] text-bone/50 [writing-mode:vertical-rl]">
                    Scroll to uncover
                  </span>
                  <span className="hero-scroll-line" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
