'use client';

/** Fixed navigation: wordmark, section links with a shared sliding indicator,
 *  primary CTA, mobile menu. */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { NAV_LINKS, SITE } from '@/config/site';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { scrollToId, scrollToTop } from '@/lib/lenis';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';
import { ArrowUpRight, CloseIcon, MenuIcon } from '@/components/ui/Icons';
import { MagneticButton } from '@/components/ui/MagneticButton';

const MENU_EASE = [0.16, 1, 0.3, 1] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const menuOpen = useExperience((state) => state.menuOpen);
  const setMenuOpen = useExperience((state) => state.setMenuOpen);
  const activeSection = useExperience((state) => state.activeSection);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();

  const navGlide = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.55 };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, setMenuOpen]);

  const handleNav = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (menuOpen) {
      setMenuOpen(false);
      window.setTimeout(() => scrollToId(id), 80);
    } else {
      scrollToId(id);
    }
  };

  return (
    <>
      {/* Scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[62] h-[2px] origin-left bg-gradient-to-r from-copper-dim via-copper to-copper-bright"
        style={{ scaleX: scrollYProgress }}
      />

      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[60] transition-[background-color,border-color,backdrop-filter] duration-700',
          scrolled || menuOpen
            ? 'border-b border-copper/15 bg-[#070709]/72 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-black/60 to-transparent',
        )}
      >
        <div className="mx-auto flex h-[var(--nav-h)] max-w-[1800px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10 3xl:px-14">
          {/* Wordmark (text only) */}
          <a
            href="#hero"
            onClick={(event) => {
              event.preventDefault();
              if (menuOpen) setMenuOpen(false);
              scrollToTop();
            }}
            className="pointer-events-auto flex flex-col leading-none"
            aria-label="Royal Enfield Classic 350 Stealth Black — back to top"
            data-magnetic
            data-cursor="hover"
          >
            <span className="font-display text-[1.35rem] tracking-[0.2em] text-bone sm:text-[1.5rem]">
              ROYAL ENFIELD
            </span>
            <span className="font-mono mt-1 text-[0.5rem] font-medium uppercase tracking-[0.32em] text-copper-bright/90 sm:text-[0.54rem]">
              Classic 350 · Stealth Black
            </span>
          </a>

          {/* Desktop links */}
          <nav aria-label="Primary" className="pointer-events-auto hidden items-center gap-7 lg:flex xl:gap-9">
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={`#${link.href}`}
                  onClick={handleNav(link.href)}
                  className={cn(
                    'group relative py-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.22em] transition-colors duration-300',
                    active ? 'text-bone' : 'text-bone/55 hover:text-bone',
                  )}
                  aria-current={active ? 'true' : undefined}
                >
                  {link.label}
                  {active ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={navGlide}
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-copper-bright shadow-[0_0_8px_rgba(210,176,124,0.65)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-copper transition-transform duration-500 ease-silk group-hover:scale-x-100"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <MagneticButton
              href="#book"
              variant="primary"
              className="pointer-events-auto hidden !px-5 !py-2.5 !text-[0.6rem] sm:inline-flex lg:!px-6 lg:!py-3"
              onClick={(event) => {
                event.preventDefault();
                scrollToId('book');
              }}
            >
              Book a test ride
              <ArrowUpRight />
            </MagneticButton>

            <button
              type="button"
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/30 text-bone transition-colors hover:border-copper/60 lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              data-cursor="hover"
              suppressHydrationWarning
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-menu"
            className="thin-scroll fixed inset-0 z-[58] overflow-y-auto bg-[#070709]/97 text-bone backdrop-blur-2xl lg:hidden"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex min-h-[100svh] flex-col justify-between px-6 pb-10 pt-28 sm:px-10">
              <nav aria-label="Mobile" className="flex flex-col">
                {NAV_LINKS.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={`#${link.href}`}
                    onClick={handleNav(link.href)}
                    className="group flex items-baseline justify-between border-b border-white/10 py-4 sm:py-5"
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.06 + index * 0.05, ease: MENU_EASE }}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[0.6rem] tracking-[0.24em] text-copper">0{index + 1}</span>
                      <span className="font-display text-[2.6rem] uppercase leading-none tracking-[0.03em] text-bone transition-colors group-hover:text-copper-bright sm:text-[3.4rem]">
                        {link.label}
                      </span>
                    </span>
                    <span className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-steel transition-transform duration-500 group-hover:translate-x-1">
                      View
                    </span>
                  </motion.a>
                ))}
              </nav>

              <motion.div
                className="mt-10 flex flex-col gap-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: MENU_EASE }}
              >
                <MagneticButton
                  href="#book"
                  variant="primary"
                  className="w-full"
                  onClick={(event) => {
                    event.preventDefault();
                    setMenuOpen(false);
                    window.setTimeout(() => scrollToId('book'), 80);
                  }}
                >
                  Book a test ride
                  <ArrowUpRight />
                </MagneticButton>
                <div className="font-mono flex items-center justify-between text-[0.56rem] uppercase tracking-[0.24em] text-steel">
                  <span>{SITE.brandWordmark}</span>
                  <span>Stealth Black · 349 cc</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
