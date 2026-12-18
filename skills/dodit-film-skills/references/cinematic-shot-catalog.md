# Cinematic 16-Shot Catalog, 8 Camera Angles & Hybrid Directing (v2.1)

Short-form viewers swipe away within seconds when a video recycles 4–5 eye-level static images with identical linear zoom. Follow this v2.0 directing guide so every 60-second Part feels **hand-edited like an animated short film**.

> Also read [visual-style-packs.md](./visual-style-packs.md) to pick your channel's **Style Pack** and **12 Mood Palettes**.

---

## 1. The 4-Layer Anti-Slideshow Formula

1. **Layer 1 — Unique Visual Backdrops (`12–18` per episode) + Hero Video Clips:**
   - Generate **12–18 distinct, style-locked backdrops** via `scripts/generate-scenes.mjs` (or your agent's built-in image tool using `--export-prompts`).
   - Optionally generate **2–4 short motion clips (3–5s MP4)** via an image-to-video model (Veo, Gemini Omni, Kling, Runway) for the **opening hook** and **Part 2/3 climax**, passed to `scene.backdropVideo` (muted `<OffthreadVideo>`).
2. **Layer 1.5 — Mid-Plane Parallax Cutout (optional):**
   - Supply `scene.midLayerImage` for transparent trees, silhouettes, or furniture drifting faster (`1.35×`) than the background.
3. **Layer 2 — Articulated Silhouettes + Volumetric VFX + Foreground Framers:**
   - Place characters from `SilhouetteRigs.tsx` (`10` actor types, `18` actions) ONLY when the shot benefits from foreground movement.
   - Layer `ForegroundFrames` (`foliage`, `doorframe`, `door-crack`, `curtains`, `window-bars`, `keyhole`, `tunnel-arch`) for strong 2.5D depth occlusion.
   - Vary VFX across cuts: multi-bank drifting mist, `rainIntensity`, `rainOnGlass`, `particles` (`dust` / `embers` / `ash` / `fireflies`), `swingingLamp`, `godRaysIntensity`, `flashlightSweep`, `lightningIntensity`, `heartbeatIntensity`, `glitchAtSec`.
4. **Layer 3 — Non-Linear Eased Camera Motion + 8 Real Transitions:**
   - Pick from **11 `camera.preset` curves** (`slow-dolly-in`, `pull-back-reveal`, `snap-zoom-in`, `pan-left`, `pan-right`, `tilt-up-reveal`, `tilt-down-dread`, `handheld-breathe`, `dutch-push`, `whip-settle`, `static-tension`) — never repeat the same direction 3× in a row.
   - Mix **8 active `transitionType` entries**: `cut`, `crossfade`, `lamp-flicker`, `mist-wipe`, `black-beat`, `whip-blur`, `flash-cut`, `glitch-cut`.

---

## 2. The 8 Mandatory Camera Angles (`cameraAngle`)

When writing `scenes-manifest.json`, **never generate 10 eye-level centered rooms**. Use at least **5 different `cameraAngle` values** per episode (and never 3 identical angles back-to-back):

1. `eye-level` — grounded standard perspective with deep foreground/background
2. `low-angle` — worm's-eye view looking upward so walls, trees, or gates loom overhead
3. `high-angle` — elevated shot looking downward to make the protagonist feel exposed/trapped
4. `birds-eye` — steep overhead top-down view (wet footprints on tile, winding alley, bed at night)
5. `over-the-shoulder` — framed tightly past a blurred pillar, seatback, or doorframe on one side
6. `dutch-tilt` — 10° tilted horizon for dread, confusion, or climax vertigo
7. `through-gap` — claustrophobic peek through a half-open door crack, curtain, or iron bars
8. `extreme-macro` — shallow depth-of-field close-up on a mystery prop (key, ticket, clock, puddle)

---

## 3. The 16-Shot Cinematic Variety Catalog (`shotType`)

| # | `shotType` ID | Target Hold | Recommended `camera.preset` | Suggested `foreground` / VFX | Transition |
| :-: | :--- | :-: | :--- | :--- | :--- |
| 1 | `wide-establishing` | `4.5–5.5s` | `pull-back-reveal` or `pan-right` | `foliage`, `rainIntensity`, `overlay.locationChyron` | `crossfade` |
| 2 | `low-angle-tower` | `3.5–4.5s` | `tilt-up-reveal` | `godRaysIntensity`, `lightningIntensity` | `cut` |
| 3 | `approach-threshold` | `4.0–5.0s` | `slow-dolly-in` | `doorframe`, `lampFlicker: 1.0` | `mist-wipe` |
| 4 | `two-shot-dialogue` | `4.5–5.5s` | `handheld-breathe` | `curtains` or `foliage`, warm `candle-gold` | `cut` |
| 5 | `over-the-shoulder` | `3.5–4.5s` | `slow-dolly-in` | `doorframe`, `particles: "dust"` | `cut` |
| 6 | `tight-reaction` | `3.0–4.0s` | `static-tension` | `heartbeatIntensity: 0.6`, `lampFlicker: 1.2` | `cut` |
| 7 | `interior-corridor` | `4.0–5.0s` | `slow-dolly-in` | `swingingLamp`, `tunnel-arch` | `mist-wipe` |
| 8 | `interior-room` | `4.5–5.5s` | `pan-left` | `curtains`, `rainOnGlass` | `crossfade` |
| 9 | `doorway-peek` | `3.5–4.5s` | `whip-settle` | `door-crack`, `flashlightSweep` | `black-beat` |
| 10 | `keyhole-voyeur` | `3.0–4.0s` | `slow-dolly-in` | `keyhole`, `heartbeatIntensity: 0.75` | `cut` |
| 11 | `under-door-shadow` | `3.5–4.5s` | `tilt-down-dread` | `blood-crimson`, `lampFlicker: 1.1` | `black-beat` |
| 12 | `birds-eye-topdown` | `3.5–4.5s` | `pull-back-reveal` | `godRaysIntensity: 0.4`, `particles: "ash"` | `whip-blur` |
| 13 | `window-reflection` | `4.0–5.0s` | `handheld-breathe` | `rainOnGlass`, `window-bars`, `lightningIntensity: 0.9` | `lamp-flicker` |
| 14 | `macro-prop` | `3.0–4.0s` | `slow-dolly-in` | `particles: "dust"` or `"embers"`, `sepia-1940s` | `cut` |
| 15 | `pov-flashlight` | `3.5–4.5s` | `pan-right` + `shake: 1.6` | `flashlightSweep`, `mistDensity: 0.65` | `whip-blur` |
| 16 | `dutch-climax` | `3.0–4.5s` | `dutch-push` or `snap-zoom-in` | `punchAtSec`, `glitchAtSec`, `lightsOutAtSec`, `heartbeatIntensity: 1.0` | `glitch-cut` or `flash-cut` |

---

## 4. Recommended 12-Cut Blueprint (60-Second Part · `3.5–5.5s` per cut)

Never reuse the same `backdropImage` on two adjacent cuts, and keep **every cut ≤ 6.0 seconds** (max hard gate `6.5s` in `audit-visuals.mjs`):

- **Part 1 (Hook, Arrival & Warning — 12 cuts, ~58s):**
  1. `wide-establishing` (5s · hook text + location chyron · `storm-indigo`)
  2. `low-angle-tower` (4s · `sodium-alley`)
  3. `macro-prop` (3.5s · key/ticket/sign detail · `candle-gold`)
  4. `approach-threshold` (4.5s · `corridor-dread`)
  5. `two-shot-dialogue` (5.5s · caretaker · `candle-gold`)
  6. `tight-reaction` (3.5s · warning line · `corridor-dread`)
  7. `over-the-shoulder` (4.5s · `candle-gold`)
  8. `interior-corridor` (5s · `swingingLamp` · `hospital-fluorescent`)
  9. `birds-eye-topdown` (4s · wet footprints · `moonlit-mist`)
  10. `interior-room` (5s · `rainOnGlass` · `corridor-dread`)
  11. `window-reflection` (4.5s · `storm-indigo`)
  12. `under-door-shadow` (4.5s · cliffhanger + `heartbeatIntensity` · `blood-crimson`)

- **Part 2 (Escalation Inside — 12 cuts, ~58s):**
  Alternate between `interior-room`, `macro-prop` (clock `02:14 WIB`), `doorway-peek` (`door-crack`), `interior-corridor` (`lamp-flicker`), `keyhole-voyeur`, `pov-flashlight` (`whip-blur`), `birds-eye-topdown`, `window-reflection` (`rainOnGlass` + `lightning`), `tight-reaction` (`heartbeat`), `low-angle-tower`, `under-door-shadow`, and `dutch-climax` (`snap-zoom-in` + `glitch-cut` + `lightsOutAtSec`).

- **Part 3 (Flight & Cold Dawn Twist — 12 cuts, ~58s):**
  Resume on `dutch-climax` (`flash-cut`), cut fast (`3–4s`) through `pov-flashlight`, `interior-corridor` (`whip-blur`), `over-the-shoulder`, `approach-threshold`, then **snap the palette from `ember-terror` straight to `cold-dawn`** via `black-beat` for `wide-establishing` morning reveal, `two-shot-dialogue`, `sepia-archive` flashback macro (`stylePack` override), `tight-reaction`, `macro-prop` final proof, and `window-reflection` haunting echo.

---

## 5. Camera Blocking & Character Framing Rules (v2.1 Mandatory)

Never treat a 2D silhouette rig like a flat paper sticker pasted on top of a perspective illustration. Direct every actor shot with cinema blocking:

| Situation | Avoid (Looks Flat / Unnatural) | Do This Instead (`v2.1.0`) |
| :--- | :--- | :--- |
| **Climbing stairs / walking down receding road** | Side-profile `"walk"` sliding left-to-right across ditches or steps | Use rear-3/4 `"climb-away"` or `"walk-away"` with `scale` → `endScale` aligned strictly on the stairs/road axis |
| **Two-person dialogue (`two-shot-dialogue`)** | Tiny full-body figures floating on roadside bushes or uneven slopes | Frame **waist-up Medium Shot** (`framing: "medium"`, `y: 1350–1360`, `scale: 2.72–2.78`, `x: ~740` & `~1185`); avoid pointing handheld flashlights straight into the other actor's chest |
| **Solo warning / emotional beat (`tight-reaction`)** | Full-body cutout standing over a gutter on a dark oval disc | Frame **chest-up Close-Up** (`framing: "closeup"`, `y: 1380–1385`, `scale: 3.10–3.20`) so feet exit cleanly below both `9:16` and `16:9` frames |
| **POV Flashlight (`pov-flashlight`)** | Flat translucent diagonal triangle | Enable `flashlightSweep: true` (`v2.1` darkness cutout mask + concentric LED hotspot + dust motes) on darkened misty scenes |
| **Standing near a painted or foreground doorway** | Tiny actor whose head sits below the doorknob | Calibrate human scale (`~70–79%` of doorway height, waist near doorknob); never place full-body actors on extreme close-up door backdrops |
| **Village / indoor / urban episodes** | Giant mountain-climbing camping carrier backpack | Pass `noPack: true` on `protagonist` / `companion` unless the story is an actual mountain hike |
