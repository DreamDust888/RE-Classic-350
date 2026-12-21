'use client';

/**
 * Obsidian Nocturne studio backdrop.
 *
 *  • A seamless curved cyclorama (open cylinder, back faces) in deep charcoal
 *    #0c0c10 with a brushed-slate roughness variation and a tone-on-tone
 *    ghosted ROYAL ENFIELD wordmark that only emerges where light grazes it.
 *  • One volumetric overhead / diagonal light shaft (additive GLSL cone with
 *    soft radial + Fresnel fade and a slow drift), in warm champagne amber.
 *  • Sparse 3D floating brass dust motes whose opacity follows
 *    scrollScene.effects.dust (rich in Hero, Finish and Ride).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollScene } from '@/lib/scrollState';
import { seeded } from '@/lib/utils';

const WALL_TEX_W = 2048;
const WALL_TEX_H = 1024;
const CYCLO_RADIUS = 13;
const CYCLO_HEIGHT = 13;
const CYCLO_SEGMENTS = 72;
const REPEAT_AROUND = 3;

/* ── Cyclorama texture: charcoal slate + ghosted wordmark ─────────────────── */

function paintCyclorama(useDisplayFont: boolean): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = WALL_TEX_W;
  canvas.height = WALL_TEX_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  /* Base: near-black charcoal with a soft vertical falloff. */
  const base = ctx.createLinearGradient(0, 0, 0, WALL_TEX_H);
  base.addColorStop(0, '#0e0e12');
  base.addColorStop(0.45, '#0c0c10');
  base.addColorStop(1, '#070709');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WALL_TEX_W, WALL_TEX_H);

  /* Brushed slate: many faint horizontal streaks and soft mottled clouds. */
  for (let i = 0; i < 140; i++) {
    const y = seeded(i, 11) * WALL_TEX_H;
    const h = 1 + seeded(i, 12) * 3;
    const light = seeded(i, 13) > 0.5;
    ctx.fillStyle = light ? 'rgba(255,255,255,0.014)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, WALL_TEX_W, h);
  }
  for (let i = 0; i < 80; i++) {
    const x = seeded(i, 21) * WALL_TEX_W;
    const y = seeded(i, 22) * WALL_TEX_H;
    const r = 80 + seeded(i, 23) * 260;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, seeded(i, 24) > 0.5 ? 'rgba(150,150,170,0.03)' : 'rgba(0,0,0,0.07)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* Tone-on-tone ghosted wordmark: only a few steps lighter than the wall. */
  const family = useDisplayFont ? '"Bebas Neue", Impact, "Arial Narrow", sans-serif' : 'Impact, "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 380px ${family}`;
  ctx.fillStyle = 'rgba(196, 190, 178, 0.09)';
  ctx.fillText('ROYAL ENFIELD', WALL_TEX_W * 0.5, WALL_TEX_H * 0.56);

  /* A second, finer traced outline so grazing light catches the letterforms. */
  ctx.strokeStyle = 'rgba(222, 206, 180, 0.07)';
  ctx.lineWidth = 2;
  ctx.strokeText('ROYAL ENFIELD', WALL_TEX_W * 0.5, WALL_TEX_H * 0.56);

  /* Subtle warm gradient low on the wall where the kicker light lands. */
  const low = ctx.createRadialGradient(WALL_TEX_W * 0.5, WALL_TEX_H * 1.02, 0, WALL_TEX_W * 0.5, WALL_TEX_H, WALL_TEX_W * 0.55);
  low.addColorStop(0, 'rgba(176, 141, 87, 0.08)');
  low.addColorStop(1, 'rgba(176, 141, 87, 0)');
  ctx.fillStyle = low;
  ctx.fillRect(0, 0, WALL_TEX_W, WALL_TEX_H);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(REPEAT_AROUND, 1);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/* ── Light-shaft cone ─────────────────────────────────────────────────────── */

const SHAFT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const SHAFT_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform float uStrength;
  uniform vec3 uColor;

  void main() {
    /* Soft beam: bright at the wide base, fading as it rises toward the lamp. */
    float along = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
    /* Radial feather: silhouette edges melt away. */
    float fresnel = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.35);
    float edge = smoothstep(0.05, 0.85, fresnel);
    /* Gentle drift so the shaft breathes like moving haze. */
    float drift = 0.86 + 0.14 * sin(uTime * 0.22 + vUv.x * 6.0 + vUv.y * 2.2);
    float alpha = along * edge * drift * uStrength;
    gl_FragColor = vec4(uColor * alpha, alpha);
  }
`;

/* ── Brass dust motes ─────────────────────────────────────────────────────── */

const DUST_COUNT = 150;
const DUST_BOX = { x: 4.6, yMin: 0.05, yMax: 3.1, zMin: -3.4, zMax: 4.6 };

const DUST_VERTEX = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * aSpeed;
    p.x += sin(t * 0.31 + aPhase * 6.2831) * 0.22;
    p.y += cos(t * 0.23 + aPhase * 9.11) * 0.16 + mod(uTime * 0.012 * aSpeed + aPhase, 1.0) * 0.6;
    p.z += sin(t * 0.19 + aPhase * 4.7) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSpeed * 0.4) + aPhase * 21.0);
    gl_PointSize = aSize * uPixelRatio * (26.0 / max(1.0, -mv.z));
    vAlpha = uOpacity * twinkle;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = core * core;
    if (glow <= 0.001) discard;
    gl_FragColor = vec4(uColor * glow, glow * vAlpha);
  }
`;

function makeDustGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array(DUST_COUNT * 3);
  const phases = new Float32Array(DUST_COUNT);
  const sizes = new Float32Array(DUST_COUNT);
  const speeds = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    positions[i * 3] = (seeded(i, 31) * 2 - 1) * DUST_BOX.x;
    positions[i * 3 + 1] = DUST_BOX.yMin + seeded(i, 32) * (DUST_BOX.yMax - DUST_BOX.yMin);
    positions[i * 3 + 2] = DUST_BOX.zMin + seeded(i, 33) * (DUST_BOX.zMax - DUST_BOX.zMin);
    phases[i] = seeded(i, 34);
    sizes[i] = 0.7 + seeded(i, 35) * 2.1;
    speeds[i] = 0.6 + seeded(i, 36) * 1.4;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  return geometry;
}

export function StudioBackdrop() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const dustRef = useRef<THREE.Points>(null);
  const shaftMat = useRef<THREE.ShaderMaterial>(null);
  const dustMat = useRef<THREE.ShaderMaterial>(null);
  const dustOpacity = useRef(0.15);

  useEffect(() => {
    let alive = true;
    const build = (displayFont: boolean) => {
      if (!alive) return;
      const next = paintCyclorama(displayFont);
      if (!next) return;
      setTexture((previous) => {
        previous?.dispose();
        return next;
      });
    };
    build(false);
    document.fonts?.ready.then(() => build(true)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  const shaftUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStrength: { value: 0.11 },
      uColor: { value: new THREE.Color('#f2d3a2') },
    }),
    [],
  );

  const dustGeometry = useMemo(makeDustGeometry, []);
  useEffect(() => () => dustGeometry.dispose(), [dustGeometry]);

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.15 },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color('#e2c08d') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (shaftMat.current) shaftMat.current.uniforms.uTime.value = t;
    if (dustMat.current) {
      dustMat.current.uniforms.uTime.value = t;
      dustMat.current.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);
      /* Dust density follows the timeline, richer in Hero, Finish and Ride. */
      const target = 0.08 + scrollScene.effects.dust * 0.42;
      dustOpacity.current = THREE.MathUtils.damp(dustOpacity.current, target, 2.2, dt);
      dustMat.current.uniforms.uOpacity.value = dustOpacity.current;
    }
    if (dustRef.current) {
      dustRef.current.rotation.y += dt * 0.012;
    }
  });

  return (
    <group>
      {/* Seamless obsidian curved cyclorama wrapping the whole stage. */}
      <mesh position={[0, CYCLO_HEIGHT / 2 - 0.02, 0]} renderOrder={-2}>
        <cylinderGeometry args={[CYCLO_RADIUS, CYCLO_RADIUS, CYCLO_HEIGHT, CYCLO_SEGMENTS, 1, true]} />
        <meshStandardMaterial
          key={texture ? 'wall-tex' : 'wall-plain'}
          map={texture ?? null}
          color={texture ? '#ffffff' : '#0c0c10'}
          roughness={0.86}
          metalness={0.08}
          envMapIntensity={0.32}
          side={THREE.BackSide}
          fog
        />
      </mesh>

      {/* Volumetric champagne light shaft from the upper right. */}
      <mesh position={[2.9, 4.9, -1.6]} rotation={[0.34, 0.2, -0.5]} renderOrder={4}>
        <coneGeometry args={[3.1, 9.0, 48, 1, true]} />
        <shaderMaterial
          ref={shaftMat}
          uniforms={shaftUniforms}
          vertexShader={SHAFT_VERTEX}
          fragmentShader={SHAFT_FRAGMENT}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      {/* Sparse warm brass dust motes. */}
      <points ref={dustRef} geometry={dustGeometry} frustumCulled={false} renderOrder={5}>
        <shaderMaterial
          ref={dustMat}
          uniforms={dustUniforms}
          vertexShader={DUST_VERTEX}
          fragmentShader={DUST_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          fog={false}
        />
      </points>
    </group>
  );
}

export default StudioBackdrop;
