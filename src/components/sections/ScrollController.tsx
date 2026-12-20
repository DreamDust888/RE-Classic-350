'use client';

/**
 * Connects DOM scroll to the 3D scene.
 *
 * For every section in config/timeline.ts:
 *   • a ScrollTrigger maps section progress 0 → 1 onto the camera, bike and
 *     light values through writeSectionFrame();
 *   • onToggle marks the section active in the store (nav, rail, floating
 *     controls, canvas render loop);
 *   • a scrubbed GSAP timeline fades the sticky content out at the end of the
 *     section so the next scene enters cleanly.
 *
 * A separate trigger watches the footer so the canvas can pause while it is
 * visible.
 */

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENE_SECTIONS, type SceneSectionId } from '@/config/timeline';
import { resetSceneState, writeSectionFrame } from '@/lib/scrollState';
import { useExperience } from '@/store/useExperience';

gsap.registerPlugin(ScrollTrigger);

export function ScrollController() {
  const ready = useExperience((state) => state.ready);

  useEffect(() => {
    resetSceneState();
    const triggers: ScrollTrigger[] = [];

    const ctx = gsap.context(() => {
      SCENE_SECTIONS.forEach((section) => {
        const element = document.getElementById(section.id);
        if (!element) return;

        /* Camera + scene values follow section progress. */
        // 'bottom bottom' is the period the sticky content stays pinned
        // (section height minus one viewport). The next section starts its own
        // trigger when its top reaches the top of the viewport, so the camera
        // holds its end pose while one section scrolls out and the next enters.
        const sceneTrigger = ScrollTrigger.create({
          trigger: element,
          start: 'top top',
          end: 'bottom bottom',
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            writeSectionFrame(section, self.progress);
          },
          onToggle: (self) => {
            if (!self.isActive) return;
            useExperience.getState().setActiveSection(section.id as SceneSectionId);
            writeSectionFrame(section, self.progress);
          },
        });
        triggers.push(sceneTrigger);

        /* Sticky content fade-out near the end of the section. */
        const content = element.querySelector<HTMLElement>('[data-story-content]');
        if (content && section.fadeAt < 1) {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: element,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          // Explicit duration so the whole timeline lasts 1 unit and `fadeAt`
          // is a true scroll-progress fraction (GSAP's default 0.5 s would
          // otherwise make the timeline 1.5 long and start the fade early).
          timeline.to(
            content,
            { opacity: 0, y: -34, ease: 'none', duration: Math.max(0.05, 1 - section.fadeAt) },
            section.fadeAt,
          );
        }
      });

      /* Footer: pause the canvas once the opaque footer is in view. */
      const footer = document.getElementById('site-footer');
      if (footer) {
        triggers.push(
          ScrollTrigger.create({
            trigger: footer,
            start: 'top bottom',
            // 'bottom top' is past the maximum scroll, so the trigger stays
            // active all the way to the end of the page (an 'max' end would
            // switch off at the exact bottom edge).
            end: 'bottom top',
            onToggle: (self) => {
              if (self.isActive) useExperience.getState().setActiveSection('footer');
            },
          }),
        );
      }
    });

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      ctx.revert();
    };
  }, []);

  /* Once the preloader lifts, re-measure after layout is unlocked. */
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [ready]);

  return null;
}

export default ScrollController;
