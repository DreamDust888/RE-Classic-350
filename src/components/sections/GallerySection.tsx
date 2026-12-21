'use client';

/**
 * 08 — Gallery: horizontal scroll driven by vertical scroll (GSAP ScrollTrigger).
 *
 *  • Weighted inertial scrubbing (scrub: 0.75).
 *  • Scroll-velocity-reactive micro-skew on the track + inner image parallax
 *    inside every masked card.
 *  • Click any card to open a shared-layout fullscreen editorial lightbox
 *    (Escape / backdrop close).
 *  • Reduced motion: the track becomes a normal, swipeable horizontal row.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion';
import { GALLERY_ITEMS } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { getLenisInstance } from '@/lib/lenis';
import { cn } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { ArrowUpRight } from '@/components/ui/Icons';

gsap.registerPlugin(ScrollTrigger);

const EASE = [0.16, 1, 0.3, 1] as const;

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 2.5l11 11M13.5 2.5l-11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function GalleryCard({
  item,
  index,
  total,
  progress,
  reducedMotion,
  onOpen,
}: {
  item: (typeof GALLERY_ITEMS)[number];
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
  onOpen: (index: number) => void;
}) {
  /* Inner image glides inside its masked frame as the chapter scrolls. */
  const dir = index % 2 === 0 ? 1 : -1;
  const imageY = useTransform(progress, [0, 1], [`${-5 * dir}%`, `${5 * dir}%`]);
  const imageScale = useTransform(progress, [0, 0.5, 1], [1.16, 1.12, 1.16]);

  return (
    <motion.article
      layoutId={reducedMotion ? undefined : `gallery-card-${index}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(index)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(index);
        }
      }}
      aria-label={`Open ${item.title} in fullscreen`}
      className="gallery-card group cursor-pointer focus-visible:outline-offset-4"
      data-cursor="hover"
      transition={{ duration: 0.6, ease: EASE }}
    >
      <motion.div
        className="absolute inset-0"
        style={reducedMotion ? undefined : { y: imageY, scale: imageScale }}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes="(max-width: 767px) 82vw, (max-width: 1279px) 42vw, 640px"
          className="object-cover"
          draggable={false}
        />
      </motion.div>
      {/* Cinematic overlay */}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/40" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
        <span className="font-mono rounded-full border border-copper/30 bg-black/40 px-3 py-1.5 text-[0.52rem] font-medium uppercase tracking-[0.24em] text-bone/85 backdrop-blur-md">
          {item.kicker}
        </span>
        <span className="readout text-[0.56rem] font-medium tracking-[0.24em] text-bone/60">
          {item.index} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="font-mono text-[0.54rem] font-medium uppercase tracking-[0.28em] text-copper-bright/90">
            Classic 350 · Stealth Black
          </p>
          <h3 className="mt-2 font-display text-[2.2rem] leading-[0.85] tracking-[0.03em] text-bone sm:text-[2.8rem]">
            {item.title}
          </h3>
        </div>
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-black/30 text-bone transition-all duration-500 group-hover:border-copper group-hover:bg-copper group-hover:text-black"
        >
          <ArrowUpRight />
        </span>
      </div>
      {/* Antique brass corner ticks */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l border-t border-copper-bright/60" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b border-r border-copper-bright/60" />
    </motion.article>
  );
}

export function GallerySection() {
  const section = SECTION_BY_ID.gallery;
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  /* Scroll-velocity-reactive micro-skew + slight depth on the track. */
  const velocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(velocity, { stiffness: 220, damping: 34, mass: 0.5 });
  const skewY = useTransform(smoothVelocity, [-3, 0, 3], [-1.8, 0, 1.8], { clamp: true });
  const depthY = useTransform(smoothVelocity, [-3, 0, 3], [10, 0, -10], { clamp: true });

  /* Show the real position indicator as the chapter scrolls. */
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (reducedMotion) return;
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, p)).toFixed(4)})`;
    if (countRef.current) {
      const current = Math.min(GALLERY_ITEMS.length, Math.floor(p * GALLERY_ITEMS.length) + 1);
      countRef.current.textContent = String(current).padStart(2, '0');
    }
  });

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const sectionEl = sectionRef.current;
    const track = trackRef.current;
    if (!sectionEl || !track) return;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  const close = useCallback(() => setActive(null), []);

  /* Escape closes the lightbox; page scroll is locked while it is open. */
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const lenis = getLenisInstance();
    if (lenis) lenis.stop();
    else document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      if (lenis) lenis.start();
      else document.documentElement.style.overflow = '';
    };
  }, [active, close]);

  const activeItem = active !== null ? GALLERY_ITEMS[active] : null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      data-story-section="gallery"
      className="story-section gallery-section"
      style={{ height: reducedMotion ? 'auto' : `${section.heightVh}svh` }}
      aria-labelledby="gallery-title"
    >
      <div
        className="story-sticky"
        data-story-content
        style={
          reducedMotion
            ? { position: 'relative', height: 'auto', overflow: 'visible', minHeight: '100svh' }
            : undefined
        }
      >
        {/* Header */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-end justify-between gap-6 bg-gradient-to-b from-[#070709] via-[#070709]/85 to-transparent px-5 pb-6 pt-24 sm:px-8 md:px-12 lg:px-14">
          <div>
            <div className="flex items-center gap-3">
              <span className="eyebrow !text-copper">08</span>
              <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
              <span className="eyebrow">Gallery</span>
            </div>
            <SplitText
              as="h2"
              id="gallery-title"
              lines={['Moods of stealth.']}
              className="display-sub mt-2.5 text-bone"
              amount={0.2}
            />
          </div>

          <div className="hidden items-center gap-4 pb-1.5 sm:flex" aria-hidden="true">
            <span className="readout text-[1.5rem] leading-none text-copper-bright" ref={countRef}>
              01
            </span>
            <span className="readout text-[0.58rem] font-medium tracking-[0.2em] text-steel">
              / {String(GALLERY_ITEMS.length).padStart(2, '0')}
            </span>
            <div className="ml-2 h-px w-24 overflow-hidden bg-white/15 xl:w-36">
              <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-copper" />
            </div>
          </div>
          <p className="sr-only">Scroll down to move through the gallery from left to right. Select a photo to enlarge it.</p>
        </div>

        {/* Horizontal track: outer wrapper handles skew/depth, inner handles GSAP x. */}
        <motion.div
          className="h-full w-full"
          style={reducedMotion ? undefined : { skewY, y: depthY, willChange: 'transform' }}
        >
          <div
            ref={trackRef}
            className={cn('gallery-track', reducedMotion && 'pointer-events-auto')}
            data-lenis-prevent={reducedMotion ? '' : undefined}
            style={
              reducedMotion
                ? { overflowX: 'auto', width: '100%', maxWidth: '100vw', minHeight: '100svh', paddingTop: '10rem' }
                : undefined
            }
          >
            {GALLERY_ITEMS.map((item, index) => (
              <GalleryCard
                key={item.src}
                item={item}
                index={index}
                total={GALLERY_ITEMS.length}
                progress={scrollYProgress}
                reducedMotion={reducedMotion}
                onOpen={setActive}
              />
            ))}

            {/* Closing card: brings the eye back to the CTA */}
            <div className="flex h-[min(58svh,620px)] w-[clamp(220px,24vw,360px)] shrink-0 flex-col justify-end border-l border-copper/20 pl-7 sm:pl-10">
              <p className="font-mono text-[0.54rem] font-medium uppercase tracking-[0.28em] text-copper-bright/85">
                Next
              </p>
              <p className="mt-3 font-display text-[2.6rem] leading-[0.86] tracking-[0.03em] text-bone sm:text-[3.4rem]">
                Ride it
                <br />
                yourself.
              </p>
              <p className="mt-4 max-w-[16rem] font-sans text-sm leading-relaxed text-steel">
                Keep scrolling to book a test ride beside a bike you can turn in real time.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Shared-layout fullscreen editorial lightbox (portal, above all chrome) */}
      {typeof document !== 'undefined'
        ? createPortal(
      <AnimatePresence>
        {active !== null && activeItem ? (
          <motion.div
            key="gallery-lightbox"
            className="pointer-events-auto fixed inset-0 z-[95] flex items-center justify-center bg-[#050507]/94 p-4 backdrop-blur-xl sm:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.title} — enlarged view`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.3 }}
            onClick={close}
          >
            <motion.div
              layoutId={reducedMotion ? undefined : `gallery-card-${active}`}
              className="relative h-[min(84svh,920px)] w-full max-w-[1440px] overflow-hidden rounded-lg border border-copper/25 shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95)]"
              transition={{ duration: reducedMotion ? 0 : 0.6, ease: EASE }}
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="92vw"
                className="object-cover"
                priority
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/45"
              />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 sm:p-8">
                <span className="font-mono rounded-full border border-copper/35 bg-black/45 px-3.5 py-1.5 text-[0.54rem] font-medium uppercase tracking-[0.26em] text-bone/85 backdrop-blur-md">
                  {activeItem.kicker}
                </span>
                <button
                  type="button"
                  onClick={close}
                  autoFocus
                  aria-label="Close enlarged photo"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/45 text-bone transition-colors hover:border-copper hover:text-copper-bright"
                  suppressHydrationWarning
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
                <div>
                  <p className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.3em] text-copper-bright/90">
                    Classic 350 · Stealth Black
                  </p>
                  <h3 className="mt-2 font-display text-[2.4rem] leading-[0.85] tracking-[0.03em] text-bone sm:text-[4rem]">
                    {activeItem.title}
                  </h3>
                  <p className="font-editorial mt-2 max-w-xl text-[1.05rem] text-bone/70 sm:text-[1.25rem]">
                    {activeItem.kicker} — mood study in matte black and midnight.
                  </p>
                </div>
                <span className="readout text-[0.6rem] font-medium tracking-[0.24em] text-bone/60">
                  {activeItem.index} / {String(GALLERY_ITEMS.length).padStart(2, '0')}
                </span>
              </div>
            </motion.div>
            <p className="readout pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.5rem] uppercase tracking-[0.3em] text-steel/70">
              Esc or tap outside to close
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body,
    )
       : null}
    </section>
  );
}

export default GallerySection;
