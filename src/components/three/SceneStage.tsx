'use client';

/**
 * Fixed, full-viewport 3D stage that sits behind the page content.
 *
 * • Lazy-loads the WebGL bundle after first paint / idle.
 * • Shows the static poster as the stage background while loading.
 * • Falls back to the poster if WebGL2 is missing, a runtime error occurs, or
 *   the context is lost.
 */

import { Component, type ReactNode, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MODEL } from '@/config/bike';
import { SECTION_BY_ID } from '@/config/timeline';
import { supportsWebGL2 } from '@/lib/utils';
import { useExperience } from '@/store/useExperience';

const Experience = dynamic(() => import('./Experience'), {
  ssr: false,
  loading: () => null,
});

interface BoundaryProps {
  children: ReactNode;
  onError: () => void;
}

class SceneErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

export function SceneStage() {
  const activeSection = useExperience((state) => state.activeSection);
  const sceneFallback = useExperience((state) => state.sceneFallback);
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [mountCanvas, setMountCanvas] = useState(false);
  const [crashed, setCrashed] = useState(false);

  useEffect(() => {
    if (!supportsWebGL2()) {
      setWebglOk(false);
      useExperience.getState().setSceneFallback();
      return;
    }
    setWebglOk(true);

    // Defer mounting the Canvas until the browser is idle, so the preloader and
    // the first HTML paint happen before three.js starts downloading.
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const mount = () => setMountCanvas(true);

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(mount, { timeout: 450 });
    } else {
      timeoutId = setTimeout(mount, 180);
    }

    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, []);

  const failed = webglOk === false || sceneFallback || crashed;
  const canvasVisible =
    activeSection === 'hero'
      ? true
      : activeSection === 'footer'
        ? false
        : SECTION_BY_ID[activeSection].canvasVisible;

  const handleFailure = () => {
    setCrashed(true);
    useExperience.getState().setSceneFallback();
  };

  return (
    <div
      className="scene-stage"
      data-active={canvasVisible}
      data-section={activeSection}
      data-fallback={failed}
      style={{ backgroundImage: `url(${MODEL.poster})` }}
    >
      {!failed && mountCanvas ? (
        <SceneErrorBoundary onError={handleFailure}>
          <Experience onContextLost={handleFailure} />
        </SceneErrorBoundary>
      ) : null}

      {failed ? (
        <div
          className="scene-poster"
          role="img"
          aria-label="Matte black Royal Enfield Classic 350 in a dark studio with warm rim lighting."
          style={{ backgroundImage: `url(${MODEL.poster})` }}
        />
      ) : null}
    </div>
  );
}

export default SceneStage;
