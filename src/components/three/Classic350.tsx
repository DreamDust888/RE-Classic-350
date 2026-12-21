'use client';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  <Classic350 /> — photoreal Royal Enfield Classic 350 (Stealth Black).
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  A real, fully textured 3D scan-style model (Tripo AI community gallery,
 *  /public/models/classic350-real.glb, ~3.2 MB, meshopt-compressed) replaces
 *  the old procedural bike. The GLB is one baked mesh, so this component adds
 *  the interactivity at runtime:
 *
 *    • Part explorer — a tap raycasts the mesh, converts the hit point to
 *      model space and classifies it into a part region (tank, engine,
 *      exhaust, seat, wheels, headlamp, handlebar). CameraRig then flies in.
 *    • Modifications — object-space region masks in the material shader
 *      recolour paint, engine, exhaust, leather, wheels, mirrors and lamp
 *      glow live, without touching the baked textures.
 *    • Scroll values (yaw, headlight, light levels) come from scrollState.
 *
 *  Model space: metres before scaling; 1.0 long, 0.63 tall, faces +Z,
 *  exhaust side / rider's right is -X. World: scaled ×2 (≈2.0 m long, 1.26 m
 *  tall) and lifted so the tyres rest on y = 0.
 */

import { useEffect, useMemo, useRef } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  ENGINE_PRESETS,
  EXHAUST_PRESETS,
  LAMP_PRESETS,
  PAINT_PRESETS,
  type MirrorStyle,
  type PartId,
  type SeatStyle,
  type WheelStyle,
} from '@/config/parts';
import type { SceneSectionId } from '@/config/timeline';
import { scrollScene } from '@/lib/scrollState';
import { useExperience } from '@/store/useExperience';

/** One full turntable turn takes this many seconds. */
const TURNTABLE_SECONDS = 40;
const TAU = Math.PI * 2;
/** Sections with a wide showroom camera where the bike turns on a slow turntable.
 *  Detail sections (design hotspots, finish / engine close-ups, ride) and a
 *  focused part keep the bike at its choreographed angle instead. */
const TURNTABLE_SECTIONS: ReadonlySet<string> = new Set<SceneSectionId>([
  'hero',
  'configure',
  'specs',
  'book',
]);

export const MODEL_URL = '/models/classic350-real.glb';

/* ── Model → world transform ──────────────────────────────────────────────── */

export const BIKE_SCALE = 2;
/** tyres rest on y = 0 (model bottom is y = -0.315). */
export const BIKE_LIFT = 0.315 * BIKE_SCALE;

/* ── Landmarks in model space ─────────────────────────────────────────────── */

const LAMP_LOCAL = new THREE.Vector3(0, 0.155, 0.268);
/** World position of the headlamp lens front (for glow cards + spot light). */
const LAMP_FRONT: [number, number, number] = [0, 0.945, 0.598];

const FRONT_AXLE_YZ = { y: -0.165, z: 0.355 } as const;
const REAR_AXLE_YZ = { y: -0.165, z: -0.335 } as const;
const WHEEL_HIT_R = 0.163;

/* ── Accessory tints (linear multipliers on the baked colour) ─────────────── */

const SEAT_TINT: Record<SeatStyle, [number, number, number]> = {
  onyx: [0.2, 0.185, 0.175],
  cognac: [1.0, 0.97, 0.92],
};

const WHEEL_TINT: Record<WheelStyle, [number, number, number]> = {
  silver: [1, 1, 1],
  stealth: [0.2, 0.2, 0.22],
  brass: [1.02, 0.8, 0.48],
};

const MIRROR_TINT: Record<MirrorStyle, [number, number, number]> = {
  chrome: [1, 1, 1],
  brass: [1.0, 0.78, 0.45],
  black: [0.2, 0.2, 0.22],
};

/* ── Part classification (tap → part) ─────────────────────────────────────── */

function inBox(
  x: number,
  y: number,
  z: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): boolean {
  return x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1;
}

/** Maps a point in model space (before the ×2 scale / lift) to a part id. */
export function classifyPart(p: THREE.Vector3): PartId | null {
  const { x, y, z } = p;
  const ax = Math.abs(x);

  /* Headlamp: round lamp at the front of the fork. */
  if (p.distanceTo(LAMP_LOCAL) < 0.074) return 'headlamp';

  /* Handlebar, grips, levers, speedo, mirrors. */
  if (y > 0.185 && z > 0.04 && z < 0.34 && ax < 0.26) return 'handlebar';

  /* Teardrop tank. */
  if (inBox(x, y, z, -0.1, 0.1, 0.026, 0.166, -0.05, 0.21)) return 'tank';

  /* Saddle. */
  if (inBox(x, y, z, -0.095, 0.095, 0.018, 0.11, -0.228, -0.032)) return 'seat';

  /* Exhaust: header pipe down the front of the engine + long muffler (-X side). */
  const muffler = inBox(x, y, z, -0.15, -0.035, -0.27, -0.18, -0.165, 0.125);
  const header = inBox(x, y, z, -0.15, -0.025, -0.27, 0.005, 0.105, 0.22);
  if (muffler || header) return 'exhaust';

  /* Wheels (tyres, rims, hubs). */
  const rF = Math.hypot(y - FRONT_AXLE_YZ.y, z - FRONT_AXLE_YZ.z);
  const rR = Math.hypot(y - REAR_AXLE_YZ.y, z - REAR_AXLE_YZ.z);
  if (Math.min(rF, rR) < WHEEL_HIT_R && ax < 0.062) return 'wheels';

  /* J-series single: fins + crankcase. */
  if (inBox(x, y, z, -0.1, 0.1, -0.23, 0.05, -0.08, 0.17)) return 'engine';

  /* Bodywork: front fender, rear fender + tail, side panels. */
  if (inBox(x, y, z, -0.065, 0.065, -0.26, 0.04, 0.2, 0.51)) return 'tank';
  if (inBox(x, y, z, -0.08, 0.08, -0.06, 0.11, -0.5, -0.195)) return 'tank';
  if (inBox(x, y, z, -0.1, 0.1, -0.11, 0.035, -0.245, -0.095)) return 'tank';

  /* Frame, forks, swingarm: pick the closest part so every tap gives a result. */
  return nearestPart(p);
}

const PART_CENTRES: Record<PartId, THREE.Vector3[]> = {
  tank: [new THREE.Vector3(0, 0.09, 0.08)],
  engine: [new THREE.Vector3(0, -0.09, 0.04)],
  exhaust: [new THREE.Vector3(-0.095, -0.225, -0.02)],
  seat: [new THREE.Vector3(0, 0.06, -0.13)],
  wheels: [new THREE.Vector3(0, -0.165, 0.355), new THREE.Vector3(0, -0.165, -0.335)],
  headlamp: [LAMP_LOCAL],
  handlebar: [new THREE.Vector3(0, 0.235, 0.15)],
};

function nearestPart(p: THREE.Vector3): PartId {
  let best: PartId = 'engine';
  let bestD = Infinity;
  for (const [id, centres] of Object.entries(PART_CENTRES) as [PartId, THREE.Vector3[]][]) {
    for (const c of centres) {
      const d = p.distanceToSquared(c);
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    }
  }
  return best;
}

/* ── Shader uniforms ──────────────────────────────────────────────────────── */

interface BikeUniforms {
  /** Mesh-local (quantized, node-scaled) → model space metres. */
  uMeshToModel: { value: THREE.Matrix4 };
  uPaintColor: { value: THREE.Color };
  uPaintRough: { value: number };
  uPaintMetal: { value: number };
  uEngineColor: { value: THREE.Color };
  uEngineRough: { value: number };
  uEngineMetal: { value: number };
  uExhaustColor: { value: THREE.Color };
  uExhaustRough: { value: number };
  uExhaustMetal: { value: number };
  uSeatTint: { value: THREE.Color };
  uWheelTint: { value: THREE.Color };
  uMirrorTint: { value: THREE.Color };
  uLampColor: { value: THREE.Color };
  uLampGlow: { value: number };
  uSweepPos: { value: number };
  uSweepStrength: { value: number };
  /** Momentary specular glint when a finish is changed in the UI. */
  uGlintPos: { value: number };
  uGlintStrength: { value: number };
}

function createUniforms(): BikeUniforms {
  const paint = PAINT_PRESETS.stealth;
  const engine = ENGINE_PRESETS.black;
  const exhaust = EXHAUST_PRESETS.matte;
  const lamp = LAMP_PRESETS.warm;
  return {
    uMeshToModel: { value: new THREE.Matrix4() },
    uPaintColor: { value: new THREE.Color(paint.color) },
    uPaintRough: { value: paint.roughness },
    uPaintMetal: { value: paint.metalness },
    uEngineColor: { value: new THREE.Color(engine.color) },
    uEngineRough: { value: engine.roughness },
    uEngineMetal: { value: engine.metalness },
    uExhaustColor: { value: new THREE.Color(exhaust.color) },
    uExhaustRough: { value: exhaust.roughness },
    uExhaustMetal: { value: exhaust.metalness },
    uSeatTint: { value: new THREE.Color().setRGB(...SEAT_TINT.onyx) },
    uWheelTint: { value: new THREE.Color().setRGB(...WHEEL_TINT.silver) },
    uMirrorTint: { value: new THREE.Color().setRGB(...MIRROR_TINT.chrome) },
    uLampColor: { value: new THREE.Color(lamp.color) },
    uLampGlow: { value: 0 },
    uSweepPos: { value: -0.6 },
    uSweepStrength: { value: 0 },
    uGlintPos: { value: -0.62 },
    uGlintStrength: { value: 0 },
  };
}

/* ── Shader injection ─────────────────────────────────────────────────────── */

const VERTEX_HEADER = /* glsl */ `
varying vec3 vBikePos;
uniform mat4 uMeshToModel;
`;

const FRAGMENT_HEADER = /* glsl */ `
varying vec3 vBikePos;
uniform vec3 uPaintColor;
uniform float uPaintRough;
uniform float uPaintMetal;
uniform vec3 uEngineColor;
uniform float uEngineRough;
uniform float uEngineMetal;
uniform vec3 uExhaustColor;
uniform float uExhaustRough;
uniform float uExhaustMetal;
uniform vec3 uSeatTint;
uniform vec3 uWheelTint;
uniform vec3 uMirrorTint;
uniform vec3 uLampColor;
uniform float uLampGlow;
uniform float uSweepPos;
uniform float uSweepStrength;
uniform float uGlintPos;
uniform float uGlintStrength;

float bikeBox(vec3 p, vec3 lo, vec3 hi, float s) {
  vec3 a = smoothstep(lo - s, lo + s, p) * (1.0 - smoothstep(hi - s, hi + s, p));
  return a.x * a.y * a.z;
}
`;

/* Runs right after the baked base-colour map is sampled into diffuseColor. */
const FRAGMENT_COLOR = /* glsl */ `
vec3 bp = vBikePos;
float bLum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
float rF = length(bp.yz - vec2(-0.165, 0.355));
float rR = length(bp.yz - vec2(-0.165, -0.335));
float ax = abs(bp.x);
float metalGuard = smoothstep(0.018, 0.085, bLum);

float mLamp = 1.0 - smoothstep(0.036, 0.058, length(bp - vec3(0.0, 0.155, 0.272)));
float mMirror = bikeBox(bp, vec3(-0.26, 0.2, 0.04), vec3(0.26, 0.34, 0.34), 0.004) * metalGuard;
float mExhaust = clamp(
  bikeBox(bp, vec3(-0.15, -0.265, -0.165), vec3(-0.035, -0.183, 0.125), 0.006) +
  bikeBox(bp, vec3(-0.15, -0.265, 0.105), vec3(-0.028, 0.008, 0.225), 0.006), 0.0, 1.0) * metalGuard;
float mSeat = bikeBox(bp, vec3(-0.095, 0.018, -0.228), vec3(0.095, 0.11, -0.032), 0.006);
float mWheel = (1.0 - smoothstep(0.112, 0.128, min(rF, rR))) * (1.0 - smoothstep(0.036, 0.052, ax));
float mTank = bikeBox(bp, vec3(-0.1, 0.026, -0.05), vec3(0.1, 0.168, 0.212), 0.006);
float mFenderF = bikeBox(bp, vec3(-0.066, -0.32, 0.195), vec3(0.066, 0.045, 0.51), 0.006) * smoothstep(0.148, 0.162, rF) * (1.0 - smoothstep(0.21, 0.235, rF)) * metalGuard;
float mFenderR = bikeBox(bp, vec3(-0.08, -0.06, -0.5), vec3(0.08, 0.11, -0.195), 0.006) * smoothstep(0.162, 0.182, rR) * metalGuard;
float mPanel = bikeBox(bp, vec3(-0.1, -0.11, -0.245), vec3(0.1, 0.036, -0.095), 0.006) * metalGuard;
float mPaint = clamp(mTank + mFenderF + mFenderR + mPanel, 0.0, 1.0) * (1.0 - mSeat) * (1.0 - mLamp) * (1.0 - mExhaust);
float mEngine = bikeBox(bp, vec3(-0.1, -0.23, -0.08), vec3(0.1, 0.05, 0.17), 0.006)
  * (1.0 - mExhaust) * (1.0 - mPaint) * (1.0 - smoothstep(0.162, 0.178, min(rF, rR)));

/* Paint: replace the baked silver with the selected finish, keep texture detail. */
diffuseColor.rgb = mix(diffuseColor.rgb, uPaintColor * (0.35 + bLum * 1.6), mPaint);
float sweepD = (bp.z - uSweepPos) * 13.0;
float sweep = exp(-sweepD * sweepD) * uSweepStrength * mPaint;
diffuseColor.rgb += vec3(1.0, 0.95, 0.85) * sweep * 0.22;

/* Engine + exhaust metal finishes. */
diffuseColor.rgb = mix(diffuseColor.rgb, uEngineColor * (0.45 + bLum * 2.4), mEngine);
diffuseColor.rgb = mix(diffuseColor.rgb, uExhaustColor * (0.45 + bLum * 2.4), mExhaust);

/* Leather, wheels, mirror shells. */
diffuseColor.rgb *= mix(vec3(1.0), uSeatTint, mSeat);
diffuseColor.rgb *= mix(vec3(1.0), uWheelTint, mWheel);
diffuseColor.rgb *= mix(vec3(1.0), uMirrorTint, mMirror);

/* Headlamp lens takes the warm / cool lamp colour while lit. */
diffuseColor.rgb = mix(diffuseColor.rgb, uLampColor * 1.6, mLamp * clamp(uLampGlow, 0.0, 1.0));

/* Momentary champagne glint sweeping nose to tail after a finish change. */
float glintD = (bp.z - uGlintPos) * 7.5;
float glint = exp(-glintD * glintD) * uGlintStrength;
diffuseColor.rgb += vec3(1.0, 0.89, 0.72) * glint * (0.3 + bLum * 1.1);
`;

const FRAGMENT_PBR = /* glsl */ `
roughnessFactor = mix(roughnessFactor, uPaintRough, mPaint);
metalnessFactor = mix(metalnessFactor, uPaintMetal, mPaint * 0.9);
roughnessFactor = mix(roughnessFactor, uEngineRough, mEngine);
metalnessFactor = mix(metalnessFactor, uEngineMetal, mEngine * 0.9);
roughnessFactor = mix(roughnessFactor, uExhaustRough, mExhaust);
metalnessFactor = mix(metalnessFactor, uExhaustMetal, mExhaust);
`;

function patchMaterial(material: THREE.MeshStandardMaterial, uniforms: BikeUniforms): void {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX_HEADER}`)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvBikePos = (uMeshToModel * vec4(position, 1.0)).xyz;',
      );

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_HEADER}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${FRAGMENT_COLOR}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${FRAGMENT_PBR}`)
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLampColor * mLamp * uLampGlow * 2.0;',
      );
  };
  material.customProgramCacheKey = () => 'classic350-real-v2';
  material.envMapIntensity = 0.9;
  material.needsUpdate = true;
}

/* ── Small helpers ────────────────────────────────────────────────────────── */

function dampColor(current: THREE.Color, target: THREE.Color, lambda: number, dt: number): void {
  const t = 1 - Math.exp(-lambda * dt);
  current.r += (target.r - current.r) * t;
  current.g += (target.g - current.g) * t;
  current.b += (target.b - current.b) * t;
}

/** Headlight ignition stutter, in ms since ignite. Returns 0–1. */
const FLICKER_STEPS = [0.0, 0.6, 0.05, 0.85, 0.1, 0.0, 0.4, 1.0, 0.15, 0.95, 0.3, 1.0, 1.0, 1.0];
function flickerAt(ms: number): number {
  if (ms < 0 || ms > 1190) return 1;
  return FLICKER_STEPS[Math.min(FLICKER_STEPS.length - 1, Math.floor(ms / 85))] ?? 1;
}

/* ── Main component ───────────────────────────────────────────────────────── */

export function Classic350({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const gltf = useGLTF(MODEL_URL);
  const uniforms = useMemo(createUniforms, []);

  const rootRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const glowRef = useRef<THREE.PointLight>(null);
  const lensDiscRef = useRef<THREE.MeshBasicMaterial>(null);
  const lensHaloRef = useRef<THREE.MeshBasicMaterial>(null);
  const beamMatRef = useRef<THREE.ShaderMaterial>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);
  const beamUniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);
  const targetColor = useMemo(() => new THREE.Color(), []);
  const targetTint = useMemo(() => new THREE.Color(), []);

  /* Patch the loaded GLB material once and enable shadows. */
  const model = useMemo(() => {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      /* The GLB is meshopt-quantized: the mesh node carries the scale that
       * turns the normalized attribute back into model-space metres. */
      uniforms.uMeshToModel.value.copy(mesh.matrixWorld);
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const entry of materials) {
        const material = entry as THREE.MeshStandardMaterial;
        if (!material.isMeshStandardMaterial) continue;
        if (material.map) material.map.anisotropy = 8;
        if (material.normalMap) material.normalMap.anisotropy = 8;
        patchMaterial(material, uniforms);
      }
    });
    return root;
  }, [gltf, uniforms]);

  useEffect(() => {
    if (spotRef.current) spotRef.current.target = spotTarget;
    return () => {
      document.body.style.cursor = '';
    };
  }, [spotTarget]);

  const fx = useRef({ head: 0, sweep: 0, glintT: 1, prevFinish: '' });
  /** Accumulated turntable angle, radians (unwrapped). */
  const spin = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const ui = useExperience.getState();
    const frame = scrollScene;
    const f = fx.current;
    const u = uniforms;

    /* 1 — Yaw: slow turntable in showroom sections, scroll pose + idle sway in
     * detail sections, and the nearest straight-ahead pose while a part is
     * focused or Free Look is dragging. */
    const locked = ui.selectedPart !== null || ui.freeLook;
    const turning = !reducedMotion && !locked && ui.ready && TURNTABLE_SECTIONS.has(frame.sectionId);
    if (turning) {
      spin.current += (TAU / TURNTABLE_SECONDS) * dt;
    } else {
      /* Settle on the nearest full turn so the bike faces the choreographed
       * angle again (and never swings the long way round). */
      spin.current = Math.round(spin.current / TAU) * TAU;
    }
    const idle =
      reducedMotion || locked || turning ? 0 : frame.idleYaw * Math.sin(time * frame.idleSpeed * Math.PI * 2);
    const targetYaw = locked ? spin.current : frame.yaw + spin.current + idle;
    const root = rootRef.current;
    if (root) {
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetYaw, turning ? 5 : 3, dt);
    }

    /* 2 — Paint finish. */
    const paint = PAINT_PRESETS[ui.paint];
    targetColor.set(paint.color);
    dampColor(u.uPaintColor.value, targetColor, 5, dt);
    u.uPaintRough.value = THREE.MathUtils.damp(u.uPaintRough.value, paint.roughness, 5, dt);
    u.uPaintMetal.value = THREE.MathUtils.damp(u.uPaintMetal.value, paint.metalness, 5, dt);

    /* 3 — Engine finish. */
    const engine = ENGINE_PRESETS[ui.engine];
    targetColor.set(engine.color);
    dampColor(u.uEngineColor.value, targetColor, 6, dt);
    u.uEngineRough.value = THREE.MathUtils.damp(u.uEngineRough.value, engine.roughness, 6, dt);
    u.uEngineMetal.value = THREE.MathUtils.damp(u.uEngineMetal.value, engine.metalness, 6, dt);

    /* 4 — Exhaust finish. */
    const exhaust = EXHAUST_PRESETS[ui.exhaust];
    targetColor.set(exhaust.color);
    dampColor(u.uExhaustColor.value, targetColor, 6, dt);
    u.uExhaustRough.value = THREE.MathUtils.damp(u.uExhaustRough.value, exhaust.roughness, 6, dt);
    u.uExhaustMetal.value = THREE.MathUtils.damp(u.uExhaustMetal.value, exhaust.metalness, 6, dt);

    /* 5 — Leather, wheel and mirror tints. */
    dampColor(u.uSeatTint.value, targetTint.setRGB(...SEAT_TINT[ui.seat]), 6, dt);
    dampColor(u.uWheelTint.value, targetTint.setRGB(...WHEEL_TINT[ui.wheel]), 6, dt);
    dampColor(u.uMirrorTint.value, targetTint.setRGB(...MIRROR_TINT[ui.mirrors]), 6, dt);

    /* 6 — Headlight: ignition flicker, steady glow, spotlight + soft beam. */
    const lamp = LAMP_PRESETS[ui.lamp];
    targetColor.set(lamp.emissive);
    dampColor(u.uLampColor.value, targetColor, 5, dt);

    const sinceIgnite = ui.igniteAt > 0 ? performance.now() - ui.igniteAt : Infinity;
    const flicker = reducedMotion ? 1 : flickerAt(sinceIgnite);
    const headTarget = ui.headlightOn ? frame.effects.headlight * flicker : 0;
    const lightingUp = headTarget > f.head;
    f.head = THREE.MathUtils.damp(f.head, headTarget, lightingUp ? 26 : 5, dt);
    const h = f.head;

    u.uLampGlow.value = h;
    if (spotRef.current) {
      spotRef.current.intensity = h * 32;
      spotRef.current.color.set(lamp.color);
    }
    if (glowRef.current) {
      glowRef.current.intensity = h * 1.1;
      glowRef.current.color.set(lamp.color);
    }
    if (beamMatRef.current) beamMatRef.current.uniforms.uOpacity.value = h * 0.05;
    targetColor.set(lamp.color);
    if (lensDiscRef.current) {
      lensDiscRef.current.color.setRGB(targetColor.r * h, targetColor.g * h, targetColor.b * h);
    }
    if (lensHaloRef.current) {
      lensHaloRef.current.color.setRGB(targetColor.r * 0.38 * h, targetColor.g * 0.38 * h, targetColor.b * 0.38 * h);
    }

    /* 7 — Momentary champagne glint across the whole bike when any finish is
     * switched (paint, engine, exhaust, seat, wheels, mirrors, lamp). */
    const finishSig = `${ui.paint}|${ui.engine}|${ui.exhaust}|${ui.seat}|${ui.wheel}|${ui.mirrors}|${ui.lamp}`;
    if (f.prevFinish && f.prevFinish !== finishSig) {
      f.glintT = reducedMotion ? 1 : 0;
    }
    f.prevFinish = finishSig;
    if (f.glintT < 1) {
      f.glintT = Math.min(1, f.glintT + dt / 0.85);
      u.uGlintPos.value = -0.62 + f.glintT * 1.3;
      u.uGlintStrength.value = Math.sin(Math.PI * f.glintT) * 0.85;
    } else {
      u.uGlintStrength.value = 0;
    }

    /* 8 — Light sweep across the paint in the finish section. */
    const sweeping = frame.sectionId === 'finish';
    f.sweep = THREE.MathUtils.damp(f.sweep, sweeping ? 0.6 : 0, 3, dt);
    u.uSweepPos.value = -0.55 + ((time * 0.32) % 1) * 1.1;
    u.uSweepStrength.value = f.sweep;
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 8) return;
    const root = rootRef.current;
    if (!root) return;
    const local = root.worldToLocal(event.point.clone());
    /* Wrapper group: scale ×BIKE_SCALE, lifted by BIKE_LIFT. */
    local.set(local.x / BIKE_SCALE, (local.y - BIKE_LIFT) / BIKE_SCALE, local.z / BIKE_SCALE);
    const part = classifyPart(local);
    const state = useExperience.getState();
    if (part) {
      state.setSelectedPart(part);
    } else if (state.selectedPart) {
      state.setSelectedPart(null);
    }
  };

  return (
    <group ref={rootRef} dispose={null}>
      <group position={[0, BIKE_LIFT, 0]}>
        <group scale={BIKE_SCALE}>
          <primitive object={model} onClick={handleClick} />
        </group>
      </group>

      {/* ── Headlight glow cards + beam (rotate with the bike) ─────────── */}
      <mesh position={LAMP_FRONT} renderOrder={6}>
        <circleGeometry args={[0.062, 40]} />
        <meshBasicMaterial
          ref={lensDiscRef}
          color="#000000"
          transparent
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[LAMP_FRONT[0], LAMP_FRONT[1], LAMP_FRONT[2] - 0.004]} renderOrder={5}>
        <circleGeometry args={[0.082, 40]} />
        <meshBasicMaterial
          ref={lensHaloRef}
          color="#000000"
          transparent
          opacity={0.5}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh position={[0, 0.88, 2.25]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <coneGeometry args={[0.55, 3.2, 36, 1, true]} />
        <shaderMaterial
          ref={beamMatRef}
          uniforms={beamUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            uniform float uOpacity;
            void main() {
              float along = pow(vUv.y, 1.9);
              float streak = 0.82 + 0.18 * sin(vUv.x * 34.0);
              vec3 col = vec3(1.0, 0.86, 0.68) * along * streak * uOpacity;
              gl_FragColor = vec4(col, along * uOpacity);
            }
          `}
        />
      </mesh>

      <spotLight
        ref={spotRef}
        position={[0, 0.95, 0.62]}
        angle={0.42}
        penumbra={0.85}
        distance={16}
        decay={2}
        intensity={0}
        color="#ffc98a"
      />
      <primitive object={spotTarget} position={[0, 0.8, 7]} />
      <pointLight ref={glowRef} position={[0, 0.95, 0.72]} distance={2.2} decay={2} intensity={0} color="#ffc98a" />
    </group>
  );
}

useGLTF.preload(MODEL_URL);

export default Classic350;
