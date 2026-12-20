'use client';

/** 05 — Ride experience: front view, parallax road, dust and kinetic type. */

import { useMemo, useRef, type CSSProperties } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RIDE_MARQUEE } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { seeded } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';

interface DustMote {
  left: number;
  top: number;
  size: number;
  dx: number;
  dy: number;
  opacity: number;
  duration: number;
  delay: number;
}

const MARQUEE_ITEMS = [...RIDE_MARQUEE, ...RIDE_MARQUEE, ...RIDE_MARQUEE];

function makeDust(): DustMote[] {
  return Array.from({ length: 26 }, (_, index) => {
    const a = seeded(index * 4 + 1, 1);
    const b = seeded(index * 4 + 2, 2);
    const c = seeded(index * 4 + 3, 3);
    const d = seeded(index * 4 + 4, 4);
    return {
      left: Number((6 + a * 88).toFixed(3)),
      top: Number((34 + b * 62).toFixed(3)),
      size: Number((1.8 + c * 3.8).toFixed(2)),
      dx: (d - 0.5) * 220,
      dy: -(70 + c * 170),
      opacity: Number((0.22 + d * 0.45).toFixed(3)),
      duration: Number((6 + b * 8).toFixed(2)),
      delay: Number((-a * 14).toFixed(2)),
    };
  });
}

export function RideSection() {
  const section = SECTION_BY_ID.ride;
  const sectionRef = useRef<HTMLElement>(null);
  const dust = useMemo(makeDust, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const roadX = useTransform(scrollYProgress, [0, 1], ['0px', '-1080px']);
  const marqueeX = useTransform(scrollYProgress, [0, 1], ['-3%', '-30%']);

  return (
    <section
      ref={sectionRef}
      id="ride"
      data-story-section="ride"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="ride-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Left shade for the copy */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,8,0.9) 0%, rgba(7,7,8,0.55) 27%, rgba(7,7,8,0.08) 55%, transparent 72%)',
          }}
        />

        {/* Warm horizon haze behind the headlamp */}
        <div className="ride-horizon z-[1]" aria-hidden="true" />

        {/* Parallax road, tilted in CSS perspective */}
        <div className="ride-road-wrap z-[1]" aria-hidden="true">
          <motion.div className="ride-road" style={{ backgroundPositionX: roadX }} />
        </div>

        {/* Dust motes */}
        <div className="dust-layer z-[3]" aria-hidden="true">
          {dust.map((mote, index) => {
            // Round every value to a fixed precision so server and client
            // markup match exactly (React serialises inline styles).
            const style = {
              left: `${mote.left.toFixed(3)}%`,
              top: `${mote.top.toFixed(3)}%`,
              width: `${mote.size.toFixed(2)}px`,
              height: `${mote.size.toFixed(2)}px`,
              opacity: mote.opacity.toFixed(3),
              animationDuration: `${mote.duration.toFixed(2)}s`,
              animationDelay: `${mote.delay.toFixed(2)}s`,
              '--dx': `${mote.dx.toFixed(2)}px`,
              '--dy': `${mote.dy.toFixed(2)}px`,
              '--o': mote.opacity.toFixed(3),
            } as CSSProperties;
            return <span key={index} className="dust-particle" style={style} />;
          })}
        </div>

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col px-5 pb-[5.25rem] pt-24 sm:px-8 sm:pb-20 md:px-12 lg:px-14">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="eyebrow !text-copper">05</span>
              <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
              <span className="eyebrow">The ride</span>
            </div>
            <p className="hidden font-sans text-[0.6rem] font-medium uppercase tracking-[0.28em] text-bone/50 md:block">
              City mornings · Weekend escapes
            </p>
          </div>

          <SplitText
            as="h2"
            id="ride-title"
            lines={['Every road.', 'One thump.']}
            className="display-section mt-4 max-w-[16ch] text-bone sm:mt-5"
            lineClassNames={['', 'text-bone/90']}
          />

          <Reveal delay={0.25} className="mt-4 max-w-md sm:mt-5">
            <p className="text-sm leading-relaxed text-bone/70 sm:text-[0.95rem]">
              Twist the throttle and the world gets quieter. The long-stroke single pulls from walking pace, settles
              into a calm cruise, and keeps a little theatre in reserve for the road home.
            </p>
          </Reveal>

          <Reveal delay={0.4} className="mt-5 hidden flex-wrap gap-x-6 gap-y-2 sm:flex">
            {['Smooth at 60', 'Calm at 100', 'Alive at every speed'].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-2 font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/55"
              >
                <span className="h-1 w-1 rounded-full bg-copper-bright" aria-hidden="true" />
                {item}
              </span>
            ))}
          </Reveal>
        </div>

        {/* Kinetic marquee pinned to the bottom, driven by scroll */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] overflow-hidden pb-4 pt-6 sm:pb-6" aria-hidden="true">
          <motion.div className="kinetic-strip pl-5 sm:pl-8" style={{ x: marqueeX }}>
            {MARQUEE_ITEMS.map((word, index) => (
              <span key={`${word}-${index}`} className={index % 2 === 0 ? 'text-bone/90' : 'text-outline'}>
                {word}
                <span className="ml-9 inline-block text-copper-bright/80">/</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default RideSection;
