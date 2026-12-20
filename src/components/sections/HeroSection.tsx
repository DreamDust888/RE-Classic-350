'use client';

/** 01 — Hero: bike emerging from darkness, flickering lamp, oversized type. */

import { motion } from 'framer-motion';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { scrollToId } from '@/lib/lenis';
import { useExperience } from '@/store/useExperience';
import { SplitText } from '@/components/ui/SplitText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { ArrowDown, ArrowUpRight } from '@/components/ui/Icons';

const EASE = [0.16, 1, 0.3, 1] as const;

export function HeroSection() {
  const section = SECTION_BY_ID.hero;
  const ready = useExperience((state) => state.ready);
  const reduced = usePrefersReducedMotion();
  const shown = ready || reduced;

  return (
    <section
      id="hero"
      data-story-section="hero"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="hero-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Readability gradients over the 3D stage */}
        <div aria-hidden="true" className="hero-gradient-left pointer-events-none absolute inset-0 hidden lg:block" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,7,8,0.42) 0%, transparent 22%, transparent 50%, rgba(7,7,8,0.84) 100%)',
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
            <p className="hidden font-sans text-[0.62rem] font-medium uppercase tracking-[0.28em] text-bone/55 md:block">
              349 cc · J-series · Matte finish
            </p>
            {/* Mobile scroll cue */}
            <div className="flex flex-col items-center gap-2 md:hidden" aria-hidden="true">
              <span className="font-sans text-[0.5rem] font-medium uppercase tracking-[0.28em] text-bone/55">Scroll</span>
              <span className="hero-scroll-line !h-8" />
            </div>
          </div>

          {/* Headline + actions anchored to the bottom */}
          <div className="mt-auto">
            <SplitText
              as="h1"
              id="hero-title"
              lines={['Stealth.', 'Pure.', 'Timeless.']}
              play={ready}
              delay={0.1}
              stagger={0.11}
              className="display-hero select-none text-bone [text-shadow:0_18px_60px_rgba(0,0,0,0.55)]"
              lineClassNames={[
                '',
                'pl-[15vw] text-copper-bright sm:pl-[20vw] lg:pl-[23vw]',
                '',
              ]}
            />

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
                  Unmistakably Royal Enfield.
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
                  <p className="mt-2 font-sans text-[0.56rem] font-medium uppercase tracking-[0.26em] text-bone/50">
                    Air-oil cooled single
                  </p>
                </div>
                <div className="hidden flex-col items-center gap-3 lg:flex" aria-hidden="true">
                  <span className="font-sans text-[0.52rem] font-medium uppercase tracking-[0.3em] text-bone/50 [writing-mode:vertical-rl]">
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
