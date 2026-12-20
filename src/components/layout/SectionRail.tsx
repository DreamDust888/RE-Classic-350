'use client';

/** Desktop section rail: numbered ticks with labels, driven by the active section. */

import { SCENE_SECTIONS } from '@/config/timeline';
import { scrollToId } from '@/lib/lenis';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';

export function SectionRail() {
  const activeSection = useExperience((state) => state.activeSection);

  return (
    <nav
      aria-label="Story sections"
      className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-1.5 lg:flex xl:right-7"
    >
      {SCENE_SECTIONS.map((section) => {
        const active = activeSection === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToId(section.id)}
            className="pointer-events-auto group flex items-center gap-3 py-1.5"
            aria-label={`Go to section ${section.index}: ${section.label}`}
            aria-current={active ? 'true' : undefined}
            data-cursor="hover"
            suppressHydrationWarning
          >
            <span
              className={cn(
                'font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] transition-all duration-500',
                active
                  ? 'translate-x-0 text-copper-bright opacity-100'
                  : 'translate-x-2 text-bone/70 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100',
              )}
            >
              <span className="mr-2 text-steel">{section.index}</span>
              {section.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'block h-px transition-all duration-500 ease-silk',
                active ? 'w-7 bg-copper-bright' : 'w-3.5 bg-bone/35 group-hover:w-5 group-hover:bg-bone/70',
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}

export default SectionRail;
