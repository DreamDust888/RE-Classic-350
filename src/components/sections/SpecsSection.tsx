'use client';

/** 07 — Specs: glass-morphism table with animated rows. */

import { SPEC_ROWS } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';

export function SpecsSection() {
  const section = SECTION_BY_ID.specs;

  return (
    <section
      id="specs"
      data-story-section="specs"
      className="story-section flow-mobile"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="specs-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Darken the bike behind the glass so the table stays crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,8,0.34) 0%, rgba(7,7,8,0.5) 34%, rgba(7,7,8,0.84) 64%, rgba(7,7,8,0.9) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1560px] flex-col justify-center px-5 pb-24 pt-24 sm:px-8 md:px-12 lg:flex-row lg:items-center lg:gap-14 lg:px-14 lg:py-24 xl:gap-20">
          {/* Left: heading */}
          <div className="shrink-0 lg:w-[33%] lg:max-w-[27rem]">
            <div className="flex items-center gap-3">
              <span className="eyebrow !text-copper">07</span>
              <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
              <span className="eyebrow">Specifications</span>
            </div>
            <SplitText
              as="h2"
              id="specs-title"
              lines={['The', 'numbers.']}
              className="display-section mt-3 text-bone sm:mt-4"
              lineClassNames={['', 'text-copper-bright']}
            />
            <Reveal delay={0.2} className="mt-4 max-w-sm text-sm leading-relaxed text-bone/65">
              <p>
                Numbers only tell half the story. The other half is the way 195 kilograms settle into a corner and
                the single fires out of it.
              </p>
            </Reveal>
            <Reveal delay={0.3} className="mt-6 hidden flex-wrap gap-2 lg:flex">
              {['349 cc', '5-speed', 'Dual-channel ABS', '13 L tank'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/12 bg-black/30 px-3.5 py-1.5 font-sans text-[0.56rem] font-medium uppercase tracking-[0.2em] text-bone/65 backdrop-blur-md"
                >
                  {chip}
                </span>
              ))}
            </Reveal>
          </div>

          {/* Right: glass table */}
          <div className="glass-panel pointer-events-auto mt-7 min-w-0 flex-1 rounded-3xl p-4 sm:p-7 lg:mt-0 lg:p-8 xl:p-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4 sm:mb-5 sm:pb-5">
              <div>
                <p className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.28em] text-copper-bright/85">
                  Technical sheet
                </p>
                <p className="mt-1.5 font-display text-[1.7rem] leading-none tracking-[0.06em] text-bone sm:text-[2rem]">
                  Classic 350 · Stealth Black
                </p>
              </div>
              <p className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.22em] text-steel">
                2026 · India
              </p>
            </div>

            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Technical specifications of the Royal Enfield Classic 350 in Stealth Black.
              </caption>
              <tbody>
                {SPEC_ROWS.map((row, index) => (
                  <Reveal
                    key={row.label}
                    as="tr"
                    delay={0.05 + index * 0.035}
                    y={12}
                    amount={0.1}
                    className="group border-b border-white/[0.07] last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="w-[35%] py-2.5 pr-4 align-top font-sans text-[0.56rem] font-medium uppercase tracking-[0.2em] text-steel sm:w-[31%] sm:py-3.5 sm:text-[0.64rem] sm:tracking-[0.22em]"
                    >
                      <span className="inline-flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className={
                            row.accent
                              ? 'mt-[0.32rem] inline-block h-1 w-1 shrink-0 rounded-full bg-copper-bright'
                              : 'mt-[0.32rem] inline-block h-1 w-1 shrink-0 rounded-full bg-white/15'
                          }
                        />
                        {row.label}
                      </span>
                    </th>
                    <td className="py-2.5 font-sans text-[0.8rem] leading-snug text-bone/90 transition-colors duration-500 group-hover:text-bone sm:py-3.5 sm:text-[0.92rem]">
                      {row.value}
                    </td>
                  </Reveal>
                ))}
              </tbody>
            </table>

            <p className="mt-4 border-t border-white/[0.08] pt-4 font-sans text-[0.62rem] leading-relaxed text-steel/70">
              Specifications are indicative and measured under standard test conditions. Kerb weight with 90% fuel
              and oil. Mileage figures are AISI certified. Concept options shown may differ from production.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpecsSection;
