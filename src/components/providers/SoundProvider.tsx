'use client';

/** Connects the sound toggle in the store to the Web Audio engine. */

import { useEffect, type ReactNode } from 'react';
import { getExperienceAudio } from '@/lib/audio';
import { useExperience } from '@/store/useExperience';

export function SoundProvider({ children }: { children: ReactNode }) {
  const soundOn = useExperience((state) => state.soundOn);

  useEffect(() => {
    const audio = getExperienceAudio();
    void audio.setEnabled(soundOn);
  }, [soundOn]);

  /* Subtle UI tick on interactive elements while sound is on. */
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!useExperience.getState().soundOn) return;
      const target = event.target as Element | null;
      if (!target?.closest('button, a, [role="button"], [role="radio"], [role="switch"], input, select, textarea')) {
        return;
      }
      getExperienceAudio().click();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => window.removeEventListener('pointerdown', onPointerDown, true);
  }, []);

  return <>{children}</>;
}

export default SoundProvider;
