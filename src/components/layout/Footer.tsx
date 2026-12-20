'use client';

/** Minimal footer with social links, section shortcuts and the legal disclaimer. */

import { NAV_LINKS, SITE } from '@/config/site';
import { scrollToId, scrollToTop } from '@/lib/lenis';
import { ArrowUp, ArrowUpRight, InstagramIcon, XIcon, YoutubeIcon } from '@/components/ui/Icons';
import { MagneticButton } from '@/components/ui/MagneticButton';

const SOCIAL_ICONS = {
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  x: XIcon,
} as const;

const FOOTER_LINKS = [
  ...NAV_LINKS,
  { label: 'Test Ride', href: 'book' },
];

export function Footer() {
  return (
    <footer
      id="site-footer"
      className="relative z-20 flex min-h-[100svh] flex-col justify-center border-t border-white/[0.08] bg-[#070708] py-16 text-bone sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1800px] px-5 sm:px-8 lg:px-10 3xl:px-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_0.8fr] lg:gap-16">
          {/* Wordmark + short line */}
          <div>
            <p className="font-display text-[2rem] leading-none tracking-[0.18em] text-bone sm:text-[2.6rem]">
              ROYAL ENFIELD
            </p>
            <p className="mt-3 font-sans text-[0.6rem] font-medium uppercase tracking-[0.34em] text-copper-bright/90">
              Classic 350 · Stealth Black
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-steel">
              Built to be ridden, not parked. The thump that turned every road into a ritual, now in a finish that
              keeps its voice down and its presence loud.
            </p>
            <MagneticButton
              href="#hero"
              variant="ghost"
              className="mt-8 !px-5 !py-3 !text-[0.6rem]"
              onClick={(event) => {
                event.preventDefault();
                scrollToTop();
              }}
            >
              <ArrowUp />
              Back to top
            </MagneticButton>
          </div>

          {/* Section shortcuts */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-3 self-start">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={`#${link.href}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToId(link.href);
                }}
                className="group inline-flex w-fit items-center gap-2 py-1 font-sans text-[0.68rem] font-medium uppercase tracking-[0.24em] text-bone/65 transition-colors hover:text-copper-bright"
                data-cursor="hover"
              >
                <span className="h-px w-0 bg-copper transition-all duration-500 ease-silk group-hover:w-4" aria-hidden="true" />
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social + contact */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="eyebrow !text-bone/45">Follow the ride</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {SITE.socials.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon];
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 font-sans text-[0.6rem] font-medium uppercase tracking-[0.2em] text-bone/70 transition-all duration-500 hover:border-copper/60 hover:text-copper-bright"
                      aria-label={`${social.label} (opens in a new tab)`}
                      data-cursor="hover"
                    >
                      <Icon />
                      {social.label}
                    </a>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="eyebrow !text-bone/45">Test ride desk</p>
              <a
                href={`tel:${SITE.phone.replace(/\s/g, '')}`}
                className="mt-2 inline-flex items-center gap-2 font-sans text-sm tracking-wide text-bone/80 transition-colors hover:text-copper-bright"
                data-cursor="hover"
                suppressHydrationWarning
              >
                {SITE.phone}
                <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 h-px w-full bg-white/[0.08] sm:mt-16" />

        {/* Legal */}
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <p className="max-w-4xl text-[0.72rem] leading-relaxed text-steel/75">
            <span className="font-medium text-steel">Disclaimer — </span>
            This is an independent concept experience created for demonstration. Royal Enfield and Classic 350 are
            trademarks of Eicher Motors Ltd. This site is not affiliated with, endorsed by, or sponsored by Eicher
            Motors Ltd. Specifications are indicative and may vary by variant. Accessories, wheels, seats and mirrors
            shown are concept options; the 3D motorcycle is a CC0 base model re-shaded for this concept. Test-ride
            requests are not binding.
          </p>
          <p className="whitespace-nowrap font-sans text-[0.6rem] font-medium uppercase tracking-[0.24em] text-steel/60">
            © 2026 · Concept only
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
