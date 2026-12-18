# Visual Engine v2.1 & Subtitle Guide

Read alongside [cinematic-shot-catalog.md](./cinematic-shot-catalog.md) and [visual-style-packs.md](./visual-style-packs.md). All ready-to-use components live in [templates/remotion-engine/](../templates/remotion-engine/).

---

## 1. Starter Remotion Engine Components (`templates/remotion-engine/`)

Copy the entire folder into your project's `src/engine/` (keep `./types` sibling imports intact):

| File | Purpose |
| :--- | :--- |
| `types.ts` | Complete TypeScript contracts (`EpisodeSpec`, `PartSpec`, `SceneSpec`, `ShotType`, `CameraAngle`, `CameraMotionPreset`, `SceneTransitionType`, `ForegroundFrameKind`, `StylePackId`, `MoodPaletteId`, `ActorPlacement`). |
| `palettes.ts` | **12 Mood Palettes** + **6 Visual Style Packs** (`resolveMoodPalette`, `resolveStylePack`). |
| `cameraPresets.ts` | **11 eased camera motion curves** + organic handheld breathing + beat-synced `punchAtSec` zoom shock. |
| `ForegroundFrames.tsx` | **7 near-plane occlusion frames** (`foliage`, `doorframe`, `door-crack`, `curtains`, `window-bars`, `keyhole`, `tunnel-arch`) moving at stronger parallax. |
| `CinematicVfx.tsx` | 7-bank blurred drifting mist, rain, `rainOnGlass`, particles (`dust`, `embers`, `ash`, `fireflies`), `swingingLamp`, `godRaysIntensity`, **v2.1 optical POV `flashlightSweep`** (darkness cutout mask + concentric LED hotspot + mist scatter + illuminated dust motes), animated SVG film grain, VHS scanlines, heartbeat vignette, and chromatic glitch bursts. |
| `SilhouetteRigs.tsx` | **10 articulated silhouette actor types** (`protagonist`, `companion`, `elder`, `entity-tall`, `young-guard`, `gatekeeper`, `dancer-spirit`, `caretaker`, `shopkeeper`, `window-figure`) with **20 actions** (incl. **v2.1 rear-3/4 `walk-away` / `climb-away`**, biomechanical bent-knee gait solver, rounded joint caps, anatomically layered front arm/lantern z-order, **optical `HandheldFlashlightProp`**, `endScale` depth scaling, and `framing: "medium" | "closeup"` auto-shadow rules). |
| `HybridCinemaStage.tsx` | Core multi-plane 2.5D stage with image/video (`backdropVideo`) support, mathematically safe `9:16` + `16:9` overscan bleed, and **8 active entry transitions**. |
| `ChromeOverlay.tsx` | Editorial title block, optional VHS `REC` HUD, per-scene `SceneDiegeticOverlay` (`locationChyron`, `timestamp`, `hookText`), plus `FullIntroOverlay`, `ChapterInterludeCard`, `CliffhangerBanner`, and `ClosingOutroCard`. |
| `SubtitleOverlay.tsx` | Progressive word-by-word centered subtitles synced to millisecond line boundaries (max 5 words in `9:16`, 8 in `16:9`) with style-pack `highlightColor`. |
| `EpisodeRenderer.tsx` | Drop-in `PartRenderer`, `FullEpisodeRenderer`, and `getFullEpisodeFrames` wiring Frame 0–2 auto covers, transitions, audio mix (`sfxGain: 0.5`), and optional custom SVG environment hooks. |

---

## 2. Critical Camera & Viewport Rules

1. **Relative Pan Deltas Only:** Keep `camera.startX` / `endX` within `-75..+75` and `startY` / `endY` within `-45..+45`. Use `scene.focusX` (`0..1920`, default `960`) to center the `9:16` crop horizontally on your subject. Passing `960` into `startX` pushes the scene off-screen (caught automatically by `scripts/audit-visuals.mjs`).
2. **Automatic Overscan Bleed (v2.0 Fix):** `HybridCinemaStage` computes `minSafeBleed` from `aspect`, `maxPanX/Y`, `shakeAmp`, and `dutchAngleDeg` (`>= 1.24×` in `9:16`), preventing black edge leaks during tilts and whip pans.
3. **Full-Bleed Custom SVG Interiors:** When writing optional `renderEnvironmentBack` interior walls, draw `<rect x={-260} y={-360} width={2440} height={1820} />` so `9:16` vertical viewports (`baseViewY = -190`) never expose sky gaps above the ceiling.
4. **Keep Text Out of Generated Images:** Always prompt `NO text, NO letters, NO numbers`. Put location tags, timestamps (`02:14 WIB`), and hook titles in `scene.overlay` so typography stays razor-sharp in both `9:16` and `16:9`.
5. **Human-Scale Door & Actor Proportions (`v2.0.1`):** `ForegroundFrames` renders `doorframe` (`x: 745..1175`) and `door-crack` (`x: 710..1140`, open peek gap `x: 899..1140`, center `x ≈ 1015`) as realistic closed interior doorways (`740 px` tall, top lintel `y = 275`, floor threshold `y = 1015`, full door width `430 px`, doorknob at waist height `y = 662`). At `scale = 1.0`, adult rigs are `~262–288 px` tall (`entity-tall` is `~420 px`). Use `scale = 1.85–2.05` (`y ≈ 1005–1012`) for an adult standing right inside a foreground doorway (`~70–79%` of door height), `scale = 2.35–2.50` in front of a full-height painted backdrop door, and `scale = 1.45–1.60` for `entity-tall` looming near the top lintel.
6. **Cinematic Camera Blocking, Perspective Travel & Framing (`v2.1.0`):**
   - **Receding Roads & Stairs (`walk-away` / `climb-away` + `endScale`):** When a backdrop has stairs, a road, or a corridor receding into depth, NEVER walk side-profile characters sideways across the image. Use `action: "walk-away"` or `"climb-away"` with `scale` → `endScale` (e.g., `scale: 1.32, endScale: 0.94`, `y: 1035, endY: 895`) strictly aligned on the walkable path/steps.
   - **Waist-Up Medium & Chest-Up Close-Up Framing (`framing: "medium" | "closeup"`):** Because `9:16` viewBox spans `y = -190..1303` and `16:9` spans `y = 0..1080`, placing dialogue/reaction actors at `y: 1350–1360, scale: 2.72–2.80, framing: "medium"` or `y: 1380–1385, scale: 3.10–3.20, framing: "closeup"` cleanly crops the lower body off-frame in **both** `9:16` and `16:9`, places heads at the cinematic golden upper-middle, and automatically hides floating ground shadows.
   - **Optical Flashlights (`HandheldFlashlightProp` & `flashlightSweep`):** Handheld actor flashlights cast a multi-layered screen-blended LED emitter flare + inner bright core + outer mist scatter angled forward-downward onto the path (`rotate(98)`). POV `flashlightSweep` renders an ambient darkness cutout mask around an organically scanning circular LED hotspot (`Lissajous` handheld sway + illuminated dust motes).
   - **Costume Realism (`noPack: true`):** Set `noPack: true` for village, indoor, roadside, or pilgrimage scenes so `protagonist`/`companion` wear sleek tailored outdoor jackets instead of mountain hiking carriers.

---

## 3. Generating 12–18 Varied Backdrops

Create `episodes/epXX-<slug>/scenes-manifest.json` modeled on [templates/scenes-manifest.example.json](../templates/scenes-manifest.example.json), then run:

```bash
# Option A: Gemini Nano Banana 2.1 (recommended)
GEMINI_API_KEY="$GEMINI_API_KEY" node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json

# Option B: OpenAI gpt-image-1
OPENAI_API_KEY="$OPENAI_API_KEY" node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json --provider=openai

# Option C: Export ready-to-use prompts.md for your agent's built-in image tool
node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json --export-prompts
```

To upgrade your opening hook and climax even further, generate 2–4 short muted MP4 clips (3–5s) using an image-to-video tool and attach them via `scene.backdropVideo` — `HybridCinemaStage` automatically plays them with `<OffthreadVideo muted />` behind your VFX and foreground frames.

---

## 4. Automatic Frame 0–2 Cover Embedding

Social platforms default profile grid thumbnails to **Frame 0**.
1. Render all 4 episode posters (`1280×720` YouTube thumbnail + 3 `1080×1920` Part covers) **before** rendering MP4s.
2. Place them in `public/thumbnails/epXX/`.
3. Set `part.coverImageFile`, `episode.fullCoverVerticalFile`, and `episode.fullThumbnailHorizontalFile`.
4. `EpisodeRenderer` renders the poster on `<Sequence from={0} durationInFrames={3}>` and sets `fadeIn={false}` on Scene 1 so Frame 0 is crisp poster art with zero black flash.

---

## 5. Mandatory Automated Audit & Visual QA Gate

Before rendering any Full HD MP4:
```bash
# 1. Check scene manifest variety
node scripts/audit-visuals.mjs episodes/ep01/scenes-manifest.json

# 2. Check full TypeScript episode spec & verify assets exist in public/
node scripts/audit-visuals.mjs src/episodes/ep01.ts --public=public

# 3. Verify TypeScript compilation
npx tsc --noEmit
```
Fix every `[ERR]` (slow cuts `> 6.5s`, back-to-back repeated backdrop/shotType, 3× identical camera angles, `< 60%` hybrid coverage, absolute pixel pan coordinates, missing files) and aim for **Score ≥ 85/100**. Then render and visually inspect 6–8 `renderStill` PNGs plus all 4 thumbnail JPEGs before running final batch `renderMedia`.
