# Classic 350 — Stealth Black

A cinematic, scroll-driven 3D launch page for the Royal Enfield Classic 350 in matte Stealth Black. One pinned WebGL canvas sits behind the page while GSAP ScrollTrigger moves the camera, lights, bike and overlays through nine chapters — from a flickering headlamp in a warm daylight studio to a configurator, specs, gallery and test-ride booking.

> Independent concept experience for demonstration. Not affiliated with, endorsed by or sponsored by Eicher Motors Ltd. “Royal Enfield” and “Classic 350” are trademarks of Eicher Motors Ltd.

---

## Highlights

- **Real, textured 3D bike**: a photoreal Classic-style Royal Enfield model (`public/models/classic350-real.glb`, 333k triangles, 2K PBR textures, 3.2 MB meshopt-compressed) loaded with `useGLTF` in `src/components/three/Classic350.tsx`. It is a real generated 3D scan-style asset, not hand-built primitives.
- **Tap any part of the bike**: tapping the tank, engine, exhaust, seat, wheels, headlamp or handlebar/mirrors flies the camera to that part and opens a panel with its story, quick facts and the modifications it supports. Changes apply live to the 3D bike (paint finish, engine finish, exhaust finish, seat leather, wheel finish, mirror finish, lamp colour).
- **Warm daylight studio**: cream plaster walls with a giant ROYAL ENFIELD wordmark, diagonal sunbeams, pale reflective floor and long soft shadows, modelled on the reference photograph (`StudioBackdrop.tsx`, `ShowroomFloor.tsx`, `StudioLighting.tsx`).
- **Nine chapters**: Preloader → Hero → Design → Matte finish → Engine → Ride → Configurator → Specs → Gallery → Book a test ride → Footer, all driven by one timeline file (`src/config/timeline.ts`).
- **Configurator** with live 3D finishes: silver/matte black/brushed brass wheels, Onyx/Cognac leather, chrome/brass/black mirrors, headlight ON/OFF with ignition flicker.
- **Free Look** mode: drag to orbit with limited `OrbitControls`.
- **Motion**: masked split-line text reveals, mouse camera parallax, engine/UI Web Audio (muted by default), light film grain. No custom cursor — the normal system cursor is used.
- **Performance-minded**: lazy-loaded canvas after first paint, local HDRI, DPR capped at 2, drei `PerformanceMonitor` quality tiers, fewer post effects on mobile, poster fallback when WebGL2 is unavailable or the context is lost.
- **Accessible**: semantic landmarks and headings, labelled controls (`role="radio"`, `role="switch"`, `aria-pressed`, `aria-live`), visible focus styles, skip link, Escape closes the part panel, `prefers-reduced-motion` support.
- **Responsive** from 360 px phones to 4K displays; the configurator and the part panel become bottom sheets on narrow screens.

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 5 |
| Styling | Tailwind CSS 3.4, custom CSS in `src/app/globals.css` |
| 3D | three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` + `postprocessing` |
| Motion | GSAP + ScrollTrigger, Lenis smooth scroll, Framer Motion |
| State | Zustand |
| Fonts | Bebas Neue (display) + Inter (body) via `next/font/google` |

---

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev        # http://127.0.0.1:3000  (use -p 3100 if port 3000 is busy)
```

Production checks:

```bash
npm run typecheck  # tsc --noEmit
npm run build      # next build
npm run start      # serve the production build on 127.0.0.1:3000
```

> Stop `next dev` before you run `next build`. Both use the `.next` folder, so a build while the dev server is open can break Turbopack.

Optional environment variables (`.env.local`):

```bash
# Canonical origin used for metadata, Open Graph and sitemap URLs.
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# If set, the test-ride form POSTs its payload here as JSON.
# If unset, the form runs in demo mode and clearly says no booking was sent.
NEXT_PUBLIC_BOOKING_ENDPOINT=https://your-api.example.com/test-rides
```

---

## Project structure

```text
public/
  hdri/studio.hdr            Local studio HDRI (Poly Haven studio_small_09, 1k)
  images/poster.jpg          1920×1080 WebGL loading / fallback poster (new studio)
  images/og.jpg              1200×630 Open Graph card
  images/gallery-1..5.jpg    Gallery photography
src/
  app/
    layout.tsx               Fonts, metadata, OG/Twitter tags, viewport
    page.tsx                 Renders <HomeExperience />
    globals.css              Design tokens, utilities, light studio overlays, film grain
    robots.ts, sitemap.ts    SEO routes
  components/
    HomeExperience.tsx       Client shell: stage, chrome, sections, providers
    layout/                  Preloader, Navbar, SectionRail, FloatingControls, Footer, FilmOverlay
    providers/               SmoothScrollProvider (Lenis + ScrollTrigger), SoundProvider
    sections/                ScrollController, PartPanel + one file per chapter
    three/                   SceneStage, Experience, Classic350, CameraRig, StudioLighting,
                             StudioBackdrop, ShowroomFloor, FreeLookControls, PostEffects
    ui/                      SplitText, Reveal, MagneticButton, Icons
  config/
    timeline.ts              ★ Scroll timeline: camera keys, sections, lights, effects
    parts.ts                 ★ Part explorer: part copy, camera focus, modification options
    bike.ts                  Material presets, accessory options, light rig, camera feel
    site.ts                  Nav, design hotspot copy/coords, specs table, gallery, cities
  hooks/useMediaQuery.ts
  lib/
    scrollState.ts           High-frequency scroll → 3D values (singleton, no React re-renders)
    lenis.ts, audio.ts, utils.ts
  store/useExperience.ts     UI/scene state (Zustand): selected part, finishes, configurator
```

---

## The 3D model (`<Classic350 />`)

The bike is a real, fully textured 3D model (`public/models/classic350-real.glb`): one baked mesh with a 2K base-colour, normal and ORM texture set. It was generated with Tripo AI (public community gallery) and optimized with `gltf-transform` (simplified to ~333k triangles, textures resized to 2K, meshopt-compressed to 3.2 MB). The dev-time files are processed in Blender (portable 4.5 LTS) for inspection and renders.

Model space: 1.0 long, 0.63 tall, faces **+Z**, rider’s right side (exhaust side) is **−X**. In the scene it is scaled ×2 and lifted so the tyres rest on `y = 0` (≈2.0 m long, 1.26 m tall, wheel radius ≈0.31 m, front axle `z ≈ +0.71`, rear axle `z ≈ −0.67`).

### Parts and tap interaction

The GLB is one mesh, so taps are classified by region. `onClick` raycasts the mesh, converts the hit point from world space to model space (`rootRef.worldToLocal`, then undo the ×2 scale / lift) and runs `classifyPart()` in `Classic350.tsx`, which checks the headlamp sphere, handlebar box, tank, seat, exhaust header/muffler on −X, wheel circles, engine box and bodywork boxes, with a nearest-part fallback for the frame and forks. Then:

1. **CameraRig** flies the camera to the part’s `focus` pose in `src/config/parts.ts` (position, target, fov), pulling back slightly on portrait screens.
2. The bike yaw locks to straight ahead so the part stays under the lens.
3. **PartPanel** shows the part name, kicker, description, quick facts and its modification groups.
4. Choosing an option updates the shared store; the shader uniforms damp to the new finish values.

Tapping empty space around the bike, pressing **Escape**, or scrolling to another chapter closes the panel.

### Parts and modifiers

| Part | Focus (camera position) | Modifications |
| --- | --- | --- |
| `tank` (tank, side panels, fenders) | `[-1.72, 1.14, 0.92]` | Paint: Stealth Black, Gunmetal Grey, Halcyon Green, Marsh Grey |
| `engine` | `[-1.5, 0.72, 0.83]` | Finish: Blacked Out, Gunmetal, Polished Alloy |
| `exhaust` | `[-1.82, 0.52, 0.62]` | Finish: Matte Black, Bright Chrome, Brushed Brass |
| `seat` | `[-1.65, 1.24, -0.37]` | Leather: Onyx, Cognac |
| `wheels` | `[-1.52, 0.52, 1.67]` | Finish: Silver alloy, Matte black, Brushed brass |
| `headlamp` | `[-1.02, 1.1, 1.6]` | Colour: Warm Halogen, Cool LED |
| `handlebar` (bars + mirrors) | `[-1.25, 1.36, 1.0]` | Mirror finish: Round chrome, Brushed brass, Matte black |

Edit `PARTS`, `PART_MODIFIERS` and the `*_OPTIONS` / `*_PRESETS` tables in `src/config/parts.ts` to add parts, copy or finishes. The region boxes live in `classifyPart()` and in the `FRAGMENT_COLOR` GLSL in `Classic350.tsx` — update both together if you swap the model.

### Materials and masks

The baked `MeshStandardMaterial` is patched once with `onBeforeCompile`. The vertex shader passes the model-space position (`vBikePos`, using the mesh node matrix `uMeshToModel` because the GLB is quantized); the fragment shader computes object-space masks from that position and edits `diffuseColor` after the base-colour map, roughness/metalness after the ORM sample, and `totalEmissiveRadiance` for the lamp:

- **Paint** — inside the tank, fender and side-panel masks, the baked silver is replaced by `uPaintColor * (0.35 + luma * 1.6)` so the embossed logo and shading stay, while roughness/metalness follow the paint preset. The finish chapter sweeps a soft highlight band across `bp.z`.
- **Engine / exhaust** — same luminance-preserving replace with the engine/exhaust presets on their masks (exhaust wins over engine).
- **Seat / wheels / mirrors** — linear tint multipliers on their masks (`SEAT_TINT`, `WHEEL_TINT`, `MIRROR_TINT`).
- **Lamp** — the lens mask takes the warm/cool colour and adds emissive glow.

### Headlight

A `<spotLight>` at the lamp front `[0, 0.95, 0.62]` (target added to the rotating root group so it follows the bike), a point glow, an additive lens disc + halo at `[0, 0.945, 0.598]` and a soft additive cone beam. Ignition plays a short flicker on load or when the lamp is switched on. The model has no separate headlamp lens material, so the shader adds the emissive lens glow.

### Exploded view

In the engine chapter the front assembly (forks, fender, front wheel, headlamp, bars) slides forward, the rear wheel slides back and the tank lifts — driven by `scrollScene.explode`.

---

## Scroll timeline

All scroll behaviour lives in `src/config/timeline.ts`:

- `CAMERA_KEYS` — named poses (`heroStart`, `heroEnd`, `designEnd`, `finishEnd`, `engineEnd`, `rideEnd`, `configureEnd`, `specsEnd`, `galleryEnd`, `bookStart`). Each chapter starts at the previous ending pose.
- `SCENE_SECTIONS` — per chapter: `heightVh`, `holdAt` (camera settles at this fraction), `fadeAt` (content fade), `canvasVisible`, camera `from → to`, bike yaw/idle/explode, light levels and effects.
- `FREE_LOOK_SECTIONS` — chapters where Free Look and the part hint are available.

`ScrollController.tsx` creates one ScrollTrigger per chapter, writes the sampled frame into `scrollState.ts`, and Lenis provides the smooth scroll. `site.ts` holds the Design chapter hotspot positions (percentages of the viewport, tuned to `CAMERA_KEYS.designEnd`).

---

## Studio look

- `StudioBackdrop.tsx` paints a CanvasTexture (cream plaster gradient, giant ROYAL ENFIELD wordmark in Bebas Neue, diagonal sunbeams) and maps it onto three walls so every camera angle has a backdrop.
- `ShowroomFloor.tsx` uses drei `MeshReflectorMaterial` (pale warm stone, soft reflection), `ContactShadows` and a radial fade into the wall tone.
- `StudioLighting.tsx` mixes the local HDRI with a warm key from the upper right, bounce fill from the left, a soft back rim and a directional “sun” for the long shadow. Intensities follow the timeline lights, scaled for daylight.
- Section overlays keep dark glass cards and gradient scrims so text stays readable over the light studio. `globals.css` holds the stage overlays, film grain and reduced-motion rules.

---

## Configurator, sound, Free Look

- The Configurator chapter (wheels, seat, mirrors, headlamp) writes to the same store as the part panel, so choices made in either place stay in sync.
- Free Look mounts limited `OrbitControls` only while enabled and sets `touch-action: none` on the canvas; otherwise `pan-y`.
- Sound is muted by default; engine idle and UI clicks are generated with Web Audio (`src/lib/audio.ts`).

---

## Credits

- Fonts: Bebas Neue and Inter via Google Fonts.
- HDRI: Poly Haven `studio_small_09` (CC0).
- Motorcycle model: Royal Enfield-style Classic generated with Tripo AI (community gallery, public model download), optimized with gltf-transform; previews rendered in Blender 4.5 LTS. Check the source model’s terms before commercial use.
