'use client';

/** 04 — Engine: close-up push, exploded view, animated stat counters. */

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ENGINE_STATS, type EngineStat } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { formatCompact } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';

/** Counts from 0 to value once `started` is true. Screen readers get the final value. */
function StatValue({ stat, started }: { stat: EngineStat; started: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!started) return;
    if (reduced) {
      setValue(stat.value);
      return;
    }
    let raf = 0;
    const duration = 1900;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(stat.value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, reduced, stat.value]);

  return (
    <span aria-hidden="true" className="readout tabular-nums font-normal">
      {formatCompact(value, stat.decimals)}
    </span>
  );
}

export function EngineSection() {
  const section = SECTION_BY_ID.engine;
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.45 });

  return (
    <section
      id="engine"
      data-story-section="engine"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="engine-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Top and bottom shading for legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,7,8,0.86) 0%, rgba(7,7,8,0.3) 24%, transparent 42%, transparent 62%, rgba(7,7,8,0.82) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col px-5 pb-[5.25rem] pt-20 sm:px-8 sm:pb-8 sm:pt-24 md:px-12 lg:px-14">
          {/* Heading + note */}
          <div className="flex items-start justify-between gap-10">
            <div className="max-w-[26rem] lg:max-w-[36rem]">
              <div className="flex items-center gap-3">
                <span className="eyebrow !text-copper">04</span>
                <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
                <span className="eyebrow">Engine</span>
              </div>
              <SplitText
                as="h2"
                id="engine-title"
                lines={['The thump,', 're-engineered.']}
                className="display-section mt-3 text-bone sm:mt-4"
                lineClassNames={['', 'text-copper-bright']}
              />
            </div>

            <Reveal delay={0.25} className="hidden max-w-[17rem] text-right lg:block">
              <p className="font-sans text-[0.6rem] font-medium uppercase tracking-[0.28em] text-copper-bright/85">
                349 cc · J-series · Air-oil cooled
              </p>
              <p className="mt-3 text-sm leading-relaxed text-bone/65">
                Long-stroke single. Heavy flywheel. A beat you feel in your chest before you hear it. Scroll on to
                look closer at the finned single.
              </p>
            </Reveal>
          </div>

          {/* Bottom stat bar */}
          <div
            ref={statsRef}
            className="glass-panel mt-auto grid grid-cols-3 divide-x divide-white/[0.09] overflow-hidden rounded-2xl"
            aria-label="Engine performance"
          >
            {ENGINE_STATS.map((stat, index) => (
              <Reveal
                key={stat.id}
                delay={index * 0.1}
                y={18}
                amount={0.2}
                className="relative px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7"
              >
                <p
                  className="font-display text-[2.35rem] leading-[0.82] text-bone sm:text-[4rem] lg:text-[5.2rem]"
                  aria-label={`${formatCompact(stat.value, stat.decimals)} ${stat.unit}, ${stat.label}, ${stat.detail}`}
                >
                  <StatValue stat={stat} started={statsInView} />
                  <span className="ml-1.5 align-baseline font-sans text-[0.28em] font-semibold uppercase tracking-[0.14em] text-copper-bright sm:ml-2">
                    {stat.unit}
                  </span>
                </p>
                <p className="mt-2.5 font-sans text-[0.55rem] font-medium uppercase tracking-[0.22em] text-bone/70 sm:text-[0.62rem]">
                  {stat.label}
                </p>
                <p className="mt-1 font-sans text-[0.58rem] leading-snug text-steel sm:text-[0.68rem]">{stat.detail}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default EngineSection;
