'use client';

/** 03 — Matte finish: macro tank shot, light sweep, texture story and meters. */

import { motion } from 'framer-motion';
import { FINISH_METRICS } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';

const EASE = [0.16, 1, 0.3, 1] as const;
const CHIPS = ['Five-layer matte coat', 'Low sheen', 'Hand-finished'];

export function FinishSection() {
  const section = SECTION_BY_ID.finish;
  const reduced = usePrefersReducedMotion();

  return (
    <section
      id="finish"
      data-story-section="finish"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="finish-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Left/bottom shade so the copy reads over the macro shot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,8,0.92) 0%, rgba(7,7,8,0.72) 28%, rgba(7,7,8,0.28) 52%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to top, rgba(7,7,8,0.96) 0%, rgba(7,7,8,0.86) 36%, rgba(7,7,8,0.25) 62%, transparent 82%)',
          }}
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col justify-end px-5 pb-[5.25rem] pt-24 sm:px-8 sm:pb-20 md:px-12 lg:justify-center lg:px-14 lg:pb-16 lg:pt-28">
          <div className="w-full lg:max-w-[44%] xl:max-w-[41%]">
            <div className="flex items-center gap-3">
              <span className="eyebrow !text-copper">03</span>
              <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
              <span className="eyebrow">Matte finish</span>
            </div>

            <SplitText
              as="h2"
              id="finish-title"
              lines={['Black,', 'without gloss.']}
              className="display-section mt-3 text-bone sm:mt-4"
              lineClassNames={['', 'text-copper-bright']}
            />

            <Reveal delay={0.2} className="mt-4 max-w-lg text-sm leading-relaxed text-bone/70 sm:mt-5 sm:text-[0.95rem]">
              <p>
                Stealth Black is not a colour. It is a discipline. A low-gloss matte coat absorbs light instead of
                throwing it back — five hand-finished layers, soft-touch depth, and only enough sheen to trace the
                teardrop tank.
              </p>
            </Reveal>

            {/* Finish meters */}
            <div className="mt-6 grid max-w-md grid-cols-3 gap-4 sm:mt-8 sm:gap-6">
              {FINISH_METRICS.map((metric, index) => (
                <div key={metric.label}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.22em] text-steel">
                      {metric.label}
                    </span>
                    <span className="font-display text-[1.15rem] leading-none text-bone">{metric.value}</span>
                  </div>
                  <div className="meter-track mt-2.5">
                    <motion.div
                      className="meter-fill"
                      initial={reduced ? false : { scaleX: 0 }}
                      whileInView={reduced ? undefined : { scaleX: metric.value / 100 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 1.2, delay: 0.25 + index * 0.12, ease: EASE }}
                      style={reduced ? { transform: `scaleX(${metric.value / 100})` } : undefined}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Reveal delay={0.35} className="mt-6 flex flex-wrap gap-2 sm:mt-7">
              {CHIPS.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center rounded-full border border-white/12 bg-black/25 px-3.5 py-1.5 font-sans text-[0.56rem] font-medium uppercase tracking-[0.2em] text-bone/65 backdrop-blur-md"
                >
                  {chip}
                </span>
              ))}
            </Reveal>
          </div>

          {/* Live light sweep label */}
          <div className="pointer-events-none absolute bottom-24 right-14 hidden items-center gap-3 lg:flex" aria-hidden="true">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-copper-bright opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-copper-bright" />
            </span>
            <span className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.28em] text-bone/55">
              Light sweep · live paint shader
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinishSection;
