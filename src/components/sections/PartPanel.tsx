'use client';

/**
 * Part explorer panel.
 *
 *  • When no part is selected: a small hint tells the visitor to tap the bike.
 *  • When a part is selected: a glass card shows the part story, quick facts
 *    and the modifications that part supports. Every option applies live to
 *    the 3D bike through the shared store.
 */

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MIRROR_OPTIONS, SEAT_OPTIONS, WHEEL_OPTIONS } from '@/config/bike';
import {
  ENGINE_OPTIONS,
  EXHAUST_OPTIONS,
  LAMP_OPTIONS,
  PAINT_OPTIONS,
  PART_BY_ID,
  PART_MODIFIERS,
  type PartModifier,
  type PartOption,
} from '@/config/parts';
import { FREE_LOOK_SECTIONS, type SceneSectionId } from '@/config/timeline';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';

const EASE = [0.16, 1, 0.3, 1] as const;

interface ModifierView {
  label: string;
  value: string;
  options: PartOption<string>[];
  onSelect: (id: string) => void;
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PartPanel() {
  const selectedPart = useExperience((state) => state.selectedPart);
  const activeSection = useExperience((state) => state.activeSection);
  const setSelectedPart = useExperience((state) => state.setSelectedPart);

  const paint = useExperience((state) => state.paint);
  const engine = useExperience((state) => state.engine);
  const exhaust = useExperience((state) => state.exhaust);
  const seat = useExperience((state) => state.seat);
  const wheel = useExperience((state) => state.wheel);
  const lamp = useExperience((state) => state.lamp);
  const mirrors = useExperience((state) => state.mirrors);

  /* Escape closes the part view. */
  useEffect(() => {
    if (!selectedPart) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPart(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPart, setSelectedPart]);

  if (selectedPart) {
    const part = PART_BY_ID[selectedPart];
    const modifiers: Record<PartModifier, ModifierView> = {
      paint: { label: 'Paint finish', value: paint, options: PAINT_OPTIONS, onSelect: (id) => useExperience.getState().setPaint(id as never) },
      engine: { label: 'Engine finish', value: engine, options: ENGINE_OPTIONS, onSelect: (id) => useExperience.getState().setEngine(id as never) },
      exhaust: { label: 'Exhaust finish', value: exhaust, options: EXHAUST_OPTIONS, onSelect: (id) => useExperience.getState().setExhaust(id as never) },
      seat: { label: 'Leather', value: seat, options: SEAT_OPTIONS, onSelect: (id) => useExperience.getState().setSeat(id as never) },
      wheels: { label: 'Wheel finish', value: wheel, options: WHEEL_OPTIONS, onSelect: (id) => useExperience.getState().setWheel(id as never) },
      lamp: { label: 'Lamp colour', value: lamp, options: LAMP_OPTIONS, onSelect: (id) => useExperience.getState().setLamp(id as never) },
      mirrors: { label: 'Mirror finish', value: mirrors, options: MIRROR_OPTIONS, onSelect: (id) => useExperience.getState().setMirrors(id as never) },
    };
    const active = PART_MODIFIERS[selectedPart].map((key) => modifiers[key]);

    return (
      <AnimatePresence mode="wait">
        <motion.aside
          key={part.id}
          role="dialog"
          aria-label={`${part.name} — part details and modifications`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.42, ease: EASE }}
          className="glass-panel thin-scroll pointer-events-auto fixed inset-x-3 bottom-[4.6rem] z-[55] max-h-[52svh] overflow-y-auto rounded-3xl p-4 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-1/2 sm:max-h-[78svh] sm:w-[21.5rem] sm:-translate-y-1/2 sm:p-5 lg:right-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-sans text-[0.54rem] font-medium uppercase tracking-[0.26em] text-copper-bright">
                {part.kicker}
              </p>
              <h3 className="mt-1.5 font-display text-[2rem] uppercase leading-[0.9] tracking-[0.03em] text-bone">
                {part.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPart(null)}
              aria-label="Close part details and return to the full bike"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-black/30 text-bone/80 transition-colors hover:border-copper/60 hover:text-copper-bright"
              suppressHydrationWarning
            >
              <CloseIcon />
            </button>
          </div>

          <p className="mt-3 font-sans text-[0.8rem] leading-relaxed text-bone/72">{part.copy}</p>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {part.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-1.5 font-sans text-[0.62rem] uppercase tracking-[0.14em] text-bone/60">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-copper-bright" />
                {fact}
              </li>
            ))}
          </ul>

          {active.map((group) => (
            <div key={group.label} className="mt-4 border-t border-white/[0.08] pt-3.5">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="font-sans text-[0.54rem] font-medium uppercase tracking-[0.26em] text-bone/45">
                  {group.label}
                </span>
                <span className="font-sans text-[0.62rem] font-medium tracking-wide text-copper-bright">
                  {group.options.find((option) => option.id === group.value)?.label}
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label={group.label}
                className={cn('grid gap-2', group.options.length > 2 ? 'grid-cols-2' : 'grid-cols-2')}
              >
                {group.options.map((option) => {
                  const selected = option.id === group.value;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => group.onSelect(option.id)}
                      title={option.detail}
                      suppressHydrationWarning
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-300',
                        selected
                          ? 'border-copper/65 bg-copper/[0.14]'
                          : 'border-white/10 bg-black/25 hover:border-white/25 hover:bg-black/35',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 rounded-full border border-white/25 shadow-[inset_0_0_0_2px_rgba(0,0,0,0.35)]"
                        style={{ background: option.swatch }}
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-sans text-[0.7rem] font-medium tracking-wide text-bone">
                          {option.label}
                        </span>
                        <span className="block truncate font-sans text-[0.56rem] text-steel">{option.detail}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <p className="mt-4 font-sans text-[0.56rem] uppercase tracking-[0.22em] text-bone/40">
            Changes apply to the bike live · Esc or tap beside it to close
          </p>
        </motion.aside>
      </AnimatePresence>
    );
  }

  /* Hint chip while the 3D stage is on screen. */
  const showHint =
    FREE_LOOK_SECTIONS.includes(activeSection as SceneSectionId) && activeSection !== 'configure';
  if (!showHint) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[4.8rem] z-40 flex justify-center sm:bottom-6">
      <p className="glass-panel flex items-center gap-2.5 rounded-full px-4 py-2 font-sans text-[0.56rem] font-medium uppercase tracking-[0.22em] text-bone/80">
        <span aria-hidden="true" className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-copper-bright opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-copper-bright" />
        </span>
        Tap a part of the bike to zoom in and customise it
      </p>
    </div>
  );
}

export default PartPanel;
