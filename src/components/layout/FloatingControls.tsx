'use client';

/**
 * Floating bottom-right controls: Free Look (drag to rotate) and Sound.
 * Both are real toggle buttons with aria-pressed state.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { FREE_LOOK_SECTIONS, type SceneSectionId } from '@/config/timeline';
import { cn } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';
import { OrbitIcon, SoundOffIcon, SoundOnIcon } from '@/components/ui/Icons';

export function FloatingControls() {
  const activeSection = useExperience((state) => state.activeSection);
  const freeLook = useExperience((state) => state.freeLook);
  const toggleFreeLook = useExperience((state) => state.toggleFreeLook);
  const soundOn = useExperience((state) => state.soundOn);
  const toggleSound = useExperience((state) => state.toggleSound);

  const canFreeLook = FREE_LOOK_SECTIONS.includes(activeSection as SceneSectionId);

  const pill =
    'pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2.5 font-sans text-[0.58rem] font-medium uppercase tracking-[0.22em] backdrop-blur-md transition-all duration-500';

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {freeLook ? (
          <motion.p
            key="free-look-hint"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel pointer-events-none rounded-full px-4 py-2 font-sans text-[0.58rem] font-medium uppercase tracking-[0.22em] text-copper-bright"
            role="status"
          >
            Free Look on · drag to orbit
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        {canFreeLook ? (
          <button
            type="button"
            onClick={toggleFreeLook}
            className={cn(
              pill,
              freeLook
                ? 'border-copper/70 bg-copper/15 text-copper-bright'
                : 'border-white/12 bg-black/45 text-bone/75 hover:border-copper/50 hover:text-bone',
            )}
            aria-pressed={freeLook}
            aria-label={freeLook ? 'Turn Free Look off' : 'Turn Free Look on and drag to rotate the bike'}
            title="Free Look — drag to rotate the bike"
            data-cursor="hover"
            suppressHydrationWarning
          >
            <OrbitIcon />
            <span className="hidden sm:inline">{freeLook ? 'Free Look On' : 'Free Look'}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={toggleSound}
          className={cn(
            pill,
            soundOn
              ? 'border-copper/70 bg-copper/15 text-copper-bright'
              : 'border-white/12 bg-black/45 text-bone/75 hover:border-copper/50 hover:text-bone',
          )}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on: engine idle and click sounds'}
          title="Engine idle + UI clicks (muted by default)"
          data-cursor="hover"
          suppressHydrationWarning
        >
          {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
          <span className="hidden sm:inline">{soundOn ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>
    </div>
  );
}

export default FloatingControls;
