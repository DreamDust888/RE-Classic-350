'use client';

/**
 * 08 — Gallery: horizontal scroll driven by vertical scroll (GSAP ScrollTrigger).
 * On reduced-motion setups the track becomes a normal, swipeable horizontal row.
 */

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_ITEMS } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { ArrowUpRight } from '@/components/ui/Icons';

gsap.registerPlugin(ScrollTrigger);

export function GallerySection() {
  const section = SECTION_BY_ID.gallery;
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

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
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            if (countRef.current) {
              const current = Math.min(GALLERY_ITEMS.length, Math.floor(self.progress * GALLERY_ITEMS.length) + 1);
              countRef.current.textContent = String(current).padStart(2, '0');
            }
          },
        },
      });
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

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
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-end justify-between gap-6 bg-gradient-to-b from-[#08080a] via-[#08080a]/85 to-transparent px-5 pb-6 pt-24 sm:px-8 md:px-12 lg:px-14">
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
            <span className="font-display text-[1.8rem] leading-none text-copper-bright" ref={countRef}>
              01
            </span>
            <span className="font-sans text-[0.62rem] font-medium tracking-[0.2em] text-steel">
              / {String(GALLERY_ITEMS.length).padStart(2, '0')}
            </span>
            <div className="ml-2 h-px w-24 overflow-hidden bg-white/15 xl:w-36">
              <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-copper" />
            </div>
          </div>
          <p className="sr-only">Scroll down to move through the gallery from left to right.</p>
        </div>

        {/* Horizontal track */}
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
          {GALLERY_ITEMS.map((item) => (
            <article key={item.src} className="gallery-card group" data-cursor="hover">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 767px) 82vw, (max-width: 1279px) 42vw, 640px"
                className="object-cover"
                draggable={false}
              />
              {/* Cinematic overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/35"
              />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-sans text-[0.54rem] font-medium uppercase tracking-[0.24em] text-bone/80 backdrop-blur-md">
                  {item.kicker}
                </span>
                <span className="font-sans text-[0.58rem] font-medium tracking-[0.24em] text-bone/60">
                  {item.index} / {String(GALLERY_ITEMS.length).padStart(2, '0')}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.28em] text-copper-bright/90">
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
            </article>
          ))}

          {/* Closing card: brings the eye back to the CTA */}
          <div className="flex h-[min(58svh,620px)] w-[clamp(220px,24vw,360px)] shrink-0 flex-col justify-end border-l border-white/10 pl-7 sm:pl-10">
            <p className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.28em] text-copper-bright/85">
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
      </div>
    </section>
  );
}

export default GallerySection;
