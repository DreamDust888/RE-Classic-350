'use client';

/**
 * Part explorer panel.
 *
 *  • When no part is selected: a small hint tells the visitor to tap the bike.
 *  • When a part is selected: an obsidian glass card shows the part story,
 *    quick facts and the modifications that part supports. Children stagger in
 *    on open / part switch; the selected finish ring glides between options
 *    with a shared layout animation. Every option applies live to the 3D bike.
 */

import { useEffect } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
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
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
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
  const reduced = usePrefersReducedMotion();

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

    const listVariants: Variants = {
      hidden: {},
      visible: { transition: { staggerChildren: 0.055, delayChildren: 0.06 } },
    };
    const itemVariants: Variants = {
      hidden: { opacity: 0, y: 10 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE } },
    };

    return (
      <AnimatePresence mode="wait">
        <motion.aside
          key={part.id}
          role="dialog"
          aria-label={`${part.name} — part details and modifications`}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: 14 }}
          transition={{ duration: reduced ? 0 : 0.42, ease: EASE }}
          className="glass-panel thin-scroll hairline-tick pointer-events-auto fixed inset-x-3 bottom-[4.6rem] z-[55] max-h-[52svh] overflow-y-auto rounded-3xl p-4 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-1/2 sm:max-h-[78svh] sm:w-[21.5rem] sm:-translate-y-1/2 sm:p-5 lg:right-7"
        >
          <motion.div variants={reduced ? undefined : listVariants} initial={reduced ? false : 'hidden'} animate="visible">
            <motion.div variants={reduced ? undefined : itemVariants} className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[0.52rem] font-medium uppercase tracking-[0.26em] text-copper-bright">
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
            </motion.div>

            <motion.p variants={reduced ? undefined : itemVariants} className="mt-3 font-sans text-[0.8rem] leading-relaxed text-bone/72">
              {part.copy}
            </motion.p>

            <motion.ul variants={reduced ? undefined : itemVariants} className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {part.facts.map((fact) => (
                <li key={fact} className="readout flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.12em] text-bone/60">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-copper-bright" />
                  {fact}
                </li>
              ))}
            </motion.ul>

            {active.map((group) => (
              <motion.div key={group.label} variants={reduced ? undefined : itemVariants} className="mt-4 border-t border-white/[0.08] pt-3.5">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[0.52rem] font-medium uppercase tracking-[0.26em] text-bone/45">
                    {group.label}
                  </span>
                  <span className="readout text-[0.6rem] font-medium text-copper-bright">
                    {group.options.find((option) => option.id === group.value)?.label}
                  </span>
                </div>
                <div role="radiogroup" aria-label={group.label} className="grid grid-cols-2 gap-2">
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
                          'relative flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-300',
                          selected
                            ? 'border-copper/65 bg-copper/[0.14]'
                            : 'border-white/10 bg-black/25 hover:border-white/25 hover:bg-black/35',
                        )}
                      >
                        {selected ? (
                          reduced ? (
                            <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-copper-bright/55" aria-hidden="true" />
                          ) : (
                            <motion.span
                              layoutId={`part-active-${group.label}`}
                              className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-copper-bright/55"
                              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                              aria-hidden="true"
                            />
                          )
                        ) : null}
                        <span
                          aria-hidden="true"
                          className="relative h-4 w-4 shrink-0 rounded-full border border-white/25 shadow-[inset_0_0_0_2px_rgba(0,0,0,0.35)]"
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
              </motion.div>
            ))}

            <motion.p variants={reduced ? undefined : itemVariants} className="font-mono mt-4 text-[0.52rem] uppercase tracking-[0.22em] text-bone/40">
              Changes apply to the bike live · Esc or tap beside it to close
            </motion.p>
          </motion.div>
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
