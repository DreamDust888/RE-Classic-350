'use client';

/**
 * Client shell for the one-page experience.
 * Order matters: the fixed stage sits at z-0, sections at z-10, chrome above,
 * preloader at z-100, part panel at z-55 and the part hint at z-40.
 */

import { useEffect, useState } from 'react';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { SoundProvider } from '@/components/providers/SoundProvider';
import { SceneStage } from '@/components/three/SceneStage';
import { Preloader } from '@/components/layout/Preloader';
import { Navbar } from '@/components/layout/Navbar';
import { SectionRail } from '@/components/layout/SectionRail';
import { FloatingControls } from '@/components/layout/FloatingControls';
import { FilmOverlay } from '@/components/layout/FilmOverlay';
import { Footer } from '@/components/layout/Footer';
import { PartPanel } from '@/components/sections/PartPanel';
import { ScrollController } from '@/components/sections/ScrollController';
import { HeroSection } from '@/components/sections/HeroSection';
import { DesignSection } from '@/components/sections/DesignSection';
import { FinishSection } from '@/components/sections/FinishSection';
import { EngineSection } from '@/components/sections/EngineSection';
import { RideSection } from '@/components/sections/RideSection';
import { ConfiguratorSection } from '@/components/sections/ConfiguratorSection';
import { SpecsSection } from '@/components/sections/SpecsSection';
import { GallerySection } from '@/components/sections/GallerySection';
import { BookRideSection } from '@/components/sections/BookRideSection';

export function HomeExperience() {
  /*
   * Mount the experience on the client only, after hydration.
   *
   * Browser extensions (softphones, form fillers, translators) edit the HTML
   * before React loads — attributes, text nodes, extra elements. Hydrating
   * server-rendered page text against that DOM caused hydration errors, so the
   * server renders nothing here and React builds the tree fresh on the client.
   * There is no server text to mismatch.
   */
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    /* Tell the inline hydration guard in layout.tsx that hydration is done. */
    (window as Window & { __nxHydrated?: boolean }).__nxHydrated = true;
    setMounted(true);
  }, []);
  if (!mounted) return null;

  return (
    <SoundProvider>
      <SmoothScrollProvider>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>

        {/* Fixed 3D stage + preloader */}
        <SceneStage />
        <Preloader />

        {/* Persistent chrome */}
        <Navbar />
        <ScrollController />

        {/* Scroll story */}
        {/* pointer-events-none lets taps fall through to the 3D bike; interactive
            children opt back in with pointer-events-auto. */}
        <main id="main" tabIndex={-1} className="relative outline-none [pointer-events:none]">
          <HeroSection />
          <DesignSection />
          <FinishSection />
          <EngineSection />
          <RideSection />
          <ConfiguratorSection />
          <SpecsSection />
          <GallerySection />
          <BookRideSection />
        </main>

        <Footer />

        <SectionRail />
        <FloatingControls />
        <PartPanel />
        <FilmOverlay />
      </SmoothScrollProvider>
    </SoundProvider>
  );
}

export default HomeExperience;
