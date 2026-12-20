'use client';

/**
 * 06 — Configurator: wheels, seat, mirrors and headlight.
 * Stealth Black is fixed as the default paint; accessory choices animate in the
 * 3D scene through the shared store.
 */

import type { KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import {
  MIRROR_OPTIONS,
  SEAT_OPTIONS,
  WHEEL_OPTIONS,
  type AccessoryOption,
  type MirrorStyle,
  type SeatStyle,
  type WheelStyle,
} from '@/config/bike';
import { SECTION_BY_ID } from '@/config/timeline';
import { scrollToId } from '@/lib/lenis';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';
import { SplitText } from '@/components/ui/SplitText';
import { ArrowRight, HeadlightIcon, SparkIcon } from '@/components/ui/Icons';

interface OptionGroupProps<T extends string> {
  groupId: string;
  label: string;
  value: T;
  options: AccessoryOption<T>[];
  onChange: (value: T) => void;
}

function OptionGroup<T extends string>({ groupId, label, value, options, onChange }: OptionGroupProps<T>) {
  const current = options.find((option) => option.id === value) ?? options[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const nextIndex = (index + (forward ? 1 : -1) + options.length) % options.length;
    onChange(options[nextIndex].id);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[nextIndex]?.focus();
  };

  return (
    <div className="border-b border-white/[0.07] py-2.5 first:pt-0 sm:py-3">
      <div className="mb-1.5 flex items-baseline justify-between gap-3 sm:mb-2">
        <span className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.26em] text-bone/45">{label}</span>
        <span className="font-sans text-[0.64rem] font-medium tracking-wide text-copper-bright">{current.label}</span>
      </div>

      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
        {options.map((option, index) => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected || (!options.some((o) => o.id === value) && index === 0) ? 0 : -1}
              onClick={() => onChange(option.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'relative flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-300 sm:py-2.5',
                selected
                  ? 'border-copper/65 bg-copper/[0.13]'
                  : 'border-white/10 bg-black/25 hover:border-white/25 hover:bg-black/35',
              )}
              data-cursor="hover"
              suppressHydrationWarning
            >
              {selected ? (
                <motion.span
                  layoutId={`config-active-${groupId}`}
                  className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-copper-bright/55"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                />
              ) : null}
              <span
                aria-hidden="true"
                className="relative h-4 w-4 shrink-0 rounded-full border border-white/25 shadow-[inset_0_0_0_2px_rgba(0,0,0,0.4)]"
                style={{ background: option.swatch }}
              />
              <span className="relative min-w-0">
                <span className="block font-sans text-[0.72rem] font-medium tracking-wide text-bone">
                  {option.label}
                </span>
                <span className="block truncate font-sans text-[0.58rem] text-steel">{option.detail}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ConfiguratorSection() {
  const section = SECTION_BY_ID.configure;

  const wheel = useExperience((state) => state.wheel);
  const seat = useExperience((state) => state.seat);
  const mirrors = useExperience((state) => state.mirrors);
  const headlightOn = useExperience((state) => state.headlightOn);
  const setWheel = useExperience((state) => state.setWheel);
  const setSeat = useExperience((state) => state.setSeat);
  const setMirrors = useExperience((state) => state.setMirrors);
  const toggleHeadlight = useExperience((state) => state.toggleHeadlight);

  const wheelLabel = WHEEL_OPTIONS.find((option) => option.id === wheel)?.label ?? 'Silver alloy';
  const seatLabel = SEAT_OPTIONS.find((option) => option.id === seat)?.label ?? 'Onyx';
  const mirrorLabel = MIRROR_OPTIONS.find((option) => option.id === mirrors)?.label ?? 'Round chrome';
  const isDefault = wheel === 'silver' && seat === 'onyx' && mirrors === 'chrome' && headlightOn;

  const resetBuild = () => {
    setWheel('silver');
    setSeat('onyx');
    setMirrors('chrome');
    if (!headlightOn) toggleHeadlight();
  };

  return (
    <section
      id="configure"
      data-story-section="configure"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="configure-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Left shade keeps the panel readable while the bike stays clear on the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,8,0.94) 0%, rgba(7,7,8,0.8) 24%, rgba(7,7,8,0.38) 44%, transparent 64%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,7,8,0.86) 0%, rgba(7,7,8,0.25) 30%, rgba(7,7,8,0.55) 60%, rgba(7,7,8,0.94) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1800px] flex-col px-5 pb-[4.75rem] pt-20 sm:px-8 sm:pt-24 md:px-12 lg:px-14">
          <div className="flex h-full min-h-0 w-full flex-col lg:w-[42%] lg:max-w-[540px]">
            {/* Heading */}
            <div className="shrink-0">
              <div className="flex items-center gap-3">
                <span className="eyebrow !text-copper">06</span>
                <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
                <span className="eyebrow">Configure</span>
              </div>
              <SplitText
                as="h2"
                id="configure-title"
                lines={['Make it', 'yours.']}
                className="display-section mt-2.5 text-bone !text-[clamp(2.7rem,5.4vw,5.8rem)] sm:mt-3"
              />
              <p className="mt-3 hidden max-w-md text-sm leading-relaxed text-bone/65 sm:block">
                Stealth Black comes standard. Then set the details — wheels, leather, mirrors and light.
              </p>
            </div>

            {/* Control panel */}
            <div
              className="thin-scroll glass-panel pointer-events-auto mt-auto max-h-[42svh] overflow-y-auto rounded-2xl p-4 sm:max-h-[47svh] sm:p-5 lg:mt-auto lg:max-h-none lg:overflow-visible"
              data-lenis-prevent
            >
              <OptionGroup<WheelStyle>
                groupId="wheels"
                label="Wheels"
                value={wheel}
                options={WHEEL_OPTIONS}
                onChange={setWheel}
              />
              <OptionGroup<SeatStyle>
                groupId="seat"
                label="Seat"
                value={seat}
                options={SEAT_OPTIONS}
                onChange={setSeat}
              />
              <OptionGroup<MirrorStyle>
                groupId="mirrors"
                label="Mirrors"
                value={mirrors}
                options={MIRROR_OPTIONS}
                onChange={setMirrors}
              />

              {/* Headlight switch */}
              <div className="flex items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid h-9 w-9 place-items-center rounded-full border transition-colors duration-500',
                      headlightOn
                        ? 'border-copper/60 bg-copper/15 text-copper-bright'
                        : 'border-white/10 bg-black/25 text-steel',
                    )}
                  >
                    <HeadlightIcon />
                  </span>
                  <div>
                    <p
                      id="headlight-label"
                      className="font-sans text-[0.58rem] font-medium uppercase tracking-[0.26em] text-bone/70"
                    >
                      Headlight
                    </p>
                    <p className="mt-0.5 font-sans text-[0.62rem] text-steel">
                      {headlightOn ? 'On · warm halogen glow' : 'Off · resting in the dark'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={headlightOn}
                  aria-labelledby="headlight-label"
                  onClick={toggleHeadlight}
                  className={cn(
                    'flex h-7 w-[3.15rem] shrink-0 items-center rounded-full border px-1 transition-colors duration-300',
                    headlightOn
                      ? 'justify-end border-copper/70 bg-copper/35'
                      : 'justify-start border-white/15 bg-black/45',
                  )}
                  data-cursor="hover"
                  suppressHydrationWarning
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                    className="block h-5 w-5 rounded-full bg-bone shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
                  />
                </button>
              </div>

              {/* Build summary */}
              <div className="mt-1 border-t border-white/[0.07] pt-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-sans text-[0.6rem] leading-relaxed text-steel" aria-live="polite">
                    <span className="font-medium uppercase tracking-[0.2em] text-copper-bright">Your build</span>
                    <span className="mt-1 block text-bone/75">
                      Stealth Black · {wheelLabel} · {seatLabel} leather · {mirrorLabel}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={resetBuild}
                    disabled={isDefault}
                    className="shrink-0 rounded-full border border-white/12 px-3 py-1.5 font-sans text-[0.52rem] font-medium uppercase tracking-[0.2em] text-bone/60 transition-colors hover:border-copper/50 hover:text-copper-bright disabled:cursor-default disabled:opacity-30"
                    data-cursor="hover"
                    suppressHydrationWarning
                  >
                    Reset
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-sans text-[0.54rem] font-medium uppercase tracking-[0.2em] text-bone/40">
                    <SparkIcon />
                    Matte black · standard
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToId('book')}
                    className="pointer-events-auto inline-flex items-center gap-2 font-sans text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-copper-bright transition-colors hover:text-bone"
                    data-cursor="hover"
                    suppressHydrationWarning
                  >
                    Book this build
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ConfiguratorSection;
