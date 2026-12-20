'use client';

/**
 * Warm daylight studio backdrop modelled on the reference photograph:
 *   • cream / beige plaster walls with a giant condensed ROYAL ENFIELD wordmark
 *   • a soft diagonal sunbeam from the top right
 *   • three walls around the bike so the backdrop reads from every scroll angle
 *
 * The wall art is painted once into a CanvasTexture (no external image), then
 * redrawn when the display webfont is ready so the wordmark uses Bebas Neue.
 */

import { useEffect, useState } from 'react';
import * as THREE from 'three';

const WALL_TEX_W = 2048;
const WALL_TEX_H = 1024;
const WALL_W = 16;
const WALL_H = 8;
const WALL_Z = -4.6;
const WALL_X = 5.2;

function paintWall(useDisplayFont: boolean): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = WALL_TEX_W;
  canvas.height = WALL_TEX_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  /* Plaster gradient: warm cream in the centre, deeper taupe at the edges */
  const base = ctx.createLinearGradient(0, 0, WALL_TEX_W, WALL_TEX_H);
  base.addColorStop(0, '#bfab92');
  base.addColorStop(0.38, '#d2c0a9');
  base.addColorStop(0.68, '#d8c6b0');
  base.addColorStop(1, '#ab957d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WALL_TEX_W, WALL_TEX_H);

  /* Soft plaster mottling */
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * WALL_TEX_W;
    const y = Math.random() * WALL_TEX_H;
    const r = 60 + Math.random() * 220;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = Math.random() > 0.5;
    g.addColorStop(0, light ? 'rgba(255,246,232,0.05)' : 'rgba(110,88,66,0.04)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* Giant condensed wordmark, slightly darker than the wall */
  const family = useDisplayFont ? '"Bebas Neue", Impact, "Arial Narrow", sans-serif' : 'Impact, "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 430px ${family}`;
  ctx.fillStyle = 'rgba(112, 90, 68, 0.5)';
  ctx.fillText('ROYAL ENFIELD', WALL_TEX_W * 0.5, WALL_TEX_H * 0.6);

  /* Diagonal sunbeam from the top-right corner */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(WALL_TEX_W * 0.5, 0, WALL_TEX_W, WALL_TEX_H * 0.9);
  beam.addColorStop(0, 'rgba(255,247,232,0.42)');
  beam.addColorStop(0.45, 'rgba(255,240,216,0.14)');
  beam.addColorStop(1, 'rgba(255,240,216,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(WALL_TEX_W, 0);
  ctx.lineTo(WALL_TEX_W, WALL_TEX_H * 0.2);
  ctx.lineTo(WALL_TEX_W * 0.46, WALL_TEX_H);
  ctx.lineTo(WALL_TEX_W * 0.24, WALL_TEX_H);
  ctx.closePath();
  ctx.fill();

  /* Second, thinner shaft */
  const shaft = ctx.createLinearGradient(WALL_TEX_W * 0.7, 0, WALL_TEX_W * 0.95, WALL_TEX_H);
  shaft.addColorStop(0, 'rgba(255,250,240,0.22)');
  shaft.addColorStop(1, 'rgba(255,250,240,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(WALL_TEX_W * 0.915, 0);
  ctx.lineTo(WALL_TEX_W * 0.96, 0);
  ctx.lineTo(WALL_TEX_W * 0.62, WALL_TEX_H);
  ctx.lineTo(WALL_TEX_W * 0.56, WALL_TEX_H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function StudioBackdrop() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let alive = true;
    const build = (displayFont: boolean) => {
      if (!alive) return;
      const next = paintWall(displayFont);
      if (!next) return;
      setTexture((previous) => {
        previous?.dispose();
        return next;
      });
    };
    build(false);
    // Repaint once the display font has loaded so the wordmark is Bebas Neue.
    document.fonts?.ready.then(() => build(true)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  return (
    <group>
      {/* Back wall (behind the bike when seen from +Z) */}
      <mesh position={[0, WALL_H / 2 - 0.6, WALL_Z]}>
        <planeGeometry args={[WALL_W, WALL_H]} />
        <meshBasicMaterial map={texture ?? null} color={texture ? '#ffffff' : '#d6c5af'} toneMapped={false} fog={false} />
      </mesh>

      {/* Right wall — the backdrop for the side-profile (design) camera */}
      <mesh position={[WALL_X, WALL_H / 2 - 0.6, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[WALL_W, WALL_H]} />
        <meshBasicMaterial map={texture ?? null} color={texture ? '#ffffff' : '#d6c5af'} toneMapped={false} fog={false} />
      </mesh>

      {/* Left wall — backdrop for rear three-quarter views */}
      <mesh position={[-WALL_X, WALL_H / 2 - 0.6, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[WALL_W, WALL_H]} />
        <meshBasicMaterial map={texture ?? null} color={texture ? '#ffffff' : '#d6c5af'} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

export default StudioBackdrop;
