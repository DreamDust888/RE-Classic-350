'use client';

/**
 * 02 — Design: side profile with callout hotspots.
 *
 *  • Each hotspot has a dot pinned to a part of the bike (percentages of the
 *    sticky viewport, see config/site.ts).
 *  • On large screens the four labels live in clear zones around the bike and
 *    thin copper leader lines are drawn from each dot to its label. Line
 *    endpoints are measured from the live DOM, so the layout survives resizes
 *    and font changes.
 *  • Below lg the labels collapse into one glass card for the active hotspot.
 */

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HOTSPOTS, type Hotspot } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';
import { RouteIcon } from '@/components/ui/Icons';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Where each label sits on lg+ screens. The zones are chosen around the bike
 * silhouette and the headline so no label covers the motorcycle.
 */
const CARD_POSITION: Record<string, string> = {
  tank: 'lg:left-1/2 lg:top-[10%] lg:-translate-x-1/2',
  tripper: 'lg:right-14 lg:top-[24%] xl:right-16',
  headlamp: 'lg:right-14 lg:top-[48%] xl:right-16',
  fender: 'lg:left-12 lg:top-[61%] xl:left-14',
};

interface Leader {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function HotspotCard({ hotspot, active, mobile = false }: { hotspot: Hotspot; active: boolean; mobile?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border px-4 py-3.5 text-left transition-colors duration-500',
        active ? 'border-copper/55 bg-black/60' : 'border-white/10 bg-black/40',
        mobile ? 'w-full backdrop-blur-none' : 'w-full backdrop-blur-xl',
      )}
    >
      <p className="font-sans text-[0.54rem] font-medium uppercase tracking-[0.26em] text-copper-bright">
        {hotspot.kicker}
      </p>
      <p className="mt-1.5 font-display text-[1.65rem] leading-none tracking-[0.04em] text-bone">
        {hotspot.title}
      </p>
      <p className="mt-2 font-sans text-[0.74rem] leading-relaxed text-bone/65">{hotspot.copy}</p>
    </div>
  );
}

export function DesignSection() {
  const section = SECTION_BY_ID.design;
  const [active, setActive] = useState<string>('tank');
  const reduced = usePrefersReducedMotion();
  // Below lg the design camera pulls back and recentres, so the dots use a
  // second set of coordinates tuned for that framing.
  const compact = useMediaQuery('(max-width: 1023px)');
  const activeHotspot = HOTSPOTS.find((item) => item.id === active) ?? HOTSPOTS[0];

  /* Refs used to measure dot → label leader lines. */
  const stageRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [leaders, setLeaders] = useState<Leader[]>([]);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const base = stage.getBoundingClientRect();
    const next: Leader[] = [];

    for (const hotspot of HOTSPOTS) {
      const dot = dotRefs.current[hotspot.id];
      const card = cardRefs.current[hotspot.id];
      if (!dot || !card) continue;
      const d = dot.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      // Labels are display:none below lg — no line to draw.
      if (c.width < 2 || c.height < 2) continue;

      const dotX = d.left + d.width / 2;
      const dotY = d.top + d.height / 2;
      const centerX = c.left + c.width / 2;
      const centerY = c.top + c.height / 2;

      // Cast a ray from the label's centre toward the dot and stop where it
      // leaves the label box: that is the end of the leader line.
      const dx = dotX - centerX;
      const dy = dotY - centerY;
      const t = Math.min(
        c.width / 2 / Math.max(1e-6, Math.abs(dx)),
        c.height / 2 / Math.max(1e-6, Math.abs(dy)),
      );

      next.push({
        id: hotspot.id,
        x1: dotX - base.left,
        y1: dotY - base.top,
        x2: centerX + dx * t - base.left,
        y2: centerY + dy * t - base.top,
      });
    }

    setLeaders(next);
  }, []);

  useLayoutEffect(() => {
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);
    // Re-measure once web fonts settle, since label heights can change.
    document.fonts?.ready.then(schedule).catch(() => {});
    const observer = new ResizeObserver(schedule);
    if (stageRef.current) observer.observe(stageRef.current);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
      observer.disconnect();
    };
  }, [measure]);

  return (
    <section
      id="design"
      data-story-section="design"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="design-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Soft corner gradients keep the type legible over the studio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 55% at 12% 8%, rgba(7,7,8,0.82) 0%, transparent 65%), linear-gradient(to top, rgba(7,7,8,0.62) 0%, transparent 30%)',
          }}
        />

        <div className="relative z-10 h-full w-full">
          {/* Heading block */}
          <div className="absolute left-5 top-20 z-20 max-w-[22rem] sm:left-8 sm:top-24 md:left-12 lg:left-14 lg:max-w-none">
            <div className="flex items-center gap-3">
              <span className="eyebrow !text-copper">02</span>
              <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
              <span className="eyebrow">Design</span>
            </div>
            <SplitText
              as="h2"
              id="design-title"
              lines={['Obsession,', 'in every line.']}
              className="display-section mt-4 max-w-[14ch] text-bone lg:max-w-none"
              lineClassNames={['', 'text-bone/90']}
              amount={0.2}
            />
            <Reveal delay={0.25} className="mt-4 max-w-sm text-sm leading-relaxed text-bone/65 lg:mt-5">
              <p>
                A silhouette shaped by six decades of muscle memory. Every curve earns its place — and keeps it.
              </p>
            </Reveal>
            <p className="mt-5 inline-flex items-center gap-2 font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/50 lg:hidden">
              <RouteIcon />
              Tap a point to explore
            </p>
          </div>

          {/* Desktop note, top right (xl+ leaves room for the labels) */}
          <Reveal
            delay={0.35}
            className="absolute right-16 top-24 z-20 hidden max-w-[17rem] text-right xl:block"
          >
            <p className="font-sans text-[0.6rem] font-medium uppercase tracking-[0.28em] text-copper-bright/85">
              Sheet metal · Teardrop form
            </p>
            <p className="mt-3 text-sm leading-relaxed text-bone/60">
              The tank, headlamp and tail are drawn with one calm, continuous rhythm. Nothing shouts. Everything
              stays.
            </p>
          </Reveal>

          {/* Hotspots: dots are percentages of the viewport (config/site.ts) */}
          <div ref={stageRef} className="absolute inset-0 z-10" aria-label="Design highlights">
            {/* Leader lines (lg+): dot → label. Hidden from assistive tech. */}
            <svg
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
            >
              {leaders.map((line, index) => (
                <motion.line
                  key={line.id}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#d2b07c"
                  strokeWidth={1}
                  strokeLinecap="round"
                  initial={reduced ? false : { pathLength: 0, opacity: 0 }}
                  whileInView={reduced ? undefined : { pathLength: 1, opacity: 0.6 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, delay: 0.55 + index * 0.1, ease: EASE }}
                />
              ))}
            </svg>

            {HOTSPOTS.map((hotspot, index) => {
              const isActive = active === hotspot.id;
              return (
                <div key={hotspot.id}>
                  {/* Dot */}
                  <div
                    className="absolute z-10"
                    style={{
                      left: `${compact ? hotspot.xMobile : hotspot.x}%`,
                      top: `${compact ? hotspot.yMobile : hotspot.y}%`,
                    }}
                  >
                    <motion.button
                      ref={(el) => {
                        dotRefs.current[hotspot.id] = el;
                      }}
                      type="button"
                      className="hotspot-dot"
                      data-active={isActive}
                      data-cursor="hover"
                      aria-label={`${hotspot.title}. ${hotspot.copy}`}
                      aria-pressed={isActive}
                      onClick={() => setActive(hotspot.id)}
                      onFocus={() => setActive(hotspot.id)}
                      onMouseEnter={() => setActive(hotspot.id)}
                      initial={reduced ? false : { opacity: 0, scale: 0.4 }}
                      whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.7, delay: 0.3 + index * 0.12, ease: EASE }}
                    />
                  </div>

                  {/* Label card (lg+), parked in a clear zone around the bike */}
                  <motion.div
                    ref={(el) => {
                      cardRefs.current[hotspot.id] = el;
                    }}
                    className={cn(
                      'absolute z-20 hidden w-[15rem] lg:block xl:w-[16.5rem]',
                      CARD_POSITION[hotspot.id],
                    )}
                    initial={reduced ? false : { opacity: 0 }}
                    whileInView={reduced ? undefined : { opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8, delay: 0.45 + index * 0.12, ease: EASE }}
                    onMouseEnter={() => setActive(hotspot.id)}
                  >
                    <div
                      className={cn(
                        'transition-all duration-500 ease-silk',
                        isActive ? 'opacity-100' : 'opacity-55 hover:opacity-100',
                      )}
                    >
                      <HotspotCard hotspot={hotspot} active={isActive} />
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Mobile / tablet: single card for the active hotspot */}
          <div className="pointer-events-none absolute inset-x-5 bottom-[5.25rem] z-20 sm:inset-x-8 lg:hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeHotspot.id}
                className="glass-panel rounded-2xl p-1.5"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
                aria-live="polite"
              >
                <HotspotCard hotspot={activeHotspot} active mobile />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DesignSection;
