# Cinematic 12-Shot Variety Catalog & Hybrid Visual Directing (v1.1)

Use this catalog to prevent visual fatigue and give every 60-75s Part the visual richness of a hand-directed animated horror short film.

## 1. Hybrid Cinema Visual Mode (Recommended Default in v1.1)

Pure vector SVG scenes are lightweight, but holding simple geometric shapes for an entire 3-minute episode can feel flat when depicting detailed interiors (bedrooms, tiled corridors, kitchens, rainy windows, vintage furniture, or close-up objects).

**Hybrid Mode** combines the best of both worlds:
1. **Layer 1 (AI Painterly 2D Scene Backdrop):** Generate a cohesive batch of **6-10 text-free, character-free painterly dark-folklore illustrations** (`16:9`, `1920x1080`) covering the episode's distinct rooms, corridors, exteriors, and macro close-up details.
2. **Layer 2 (2.5D Motion & Color Grading in `HybridCinemaStage.tsx`):** Animate each backdrop with smooth Ken Burns pan/zoom, Dutch tilt (`dutchAngleDeg`), camera shake, and unified episode mood tinting (`backdropTintOpacity`).
3. **Layer 3 (Animated SVG Silhouettes + Volumetric VFX):** Layer moving silhouette actors, flickering practical lamps, sweeping flashlight cones (`flashlightSweep`), falling rain (`rainIntensity`), drifting fog banks (`mistDensity`), lightning flashes (`lightningIntensity`), and floating dust motes directly over the painted environment.
4. **Layer 4 (Dynamic Cut Grammar):** Vary transitions (`cut`, `crossfade`, `lamp-flicker`, `mist-wipe`, `black-beat`) so tense beats snap sharply instead of repeating identical slow fades.

---

## 2. Style-Lock Formula for Cohesive AI Scene Backdrops

Every generated backdrop in an episode MUST share the exact same style block so cutting from exterior alley to interior bedroom feels like one unified film:

```text
2D painterly dark atmospheric Indonesian folk-horror animation background, matte chiaroscuro brushwork, deep obsidian charcoal shadows (#070B09) paired with muted moonlit moss-teal mist (#1E3830) and a single warm amber tungsten practical light (#F5A623), rich architectural texture, subtle film grain, NO people, NO characters, NO text, NO watermark, NO logos, widescreen 16:9 composition with strong central focal depth safe for 9:16 vertical crop.
```

> **Important:** Always keep characters OUT of the static background image whenever you plan to animate walking/gesturing SVG silhouettes on top. Put human hands/objects into the image ONLY for pure **Macro Prop Cutaways** (`shot #10`) or **Reflection Shots** (`shot #9`).

---

## 3. The 12-Shot Cinematic Variety Catalog

Never place two identical shot distances back-to-back. Alternate between **Wide -> Medium -> Interior -> Macro Close-Up -> POV -> Reveal** across **7-9 scene cuts per Part** (`5-9 seconds` per cut).

| # | Shot Preset | Duration | Camera Deltas (`startX->endX`, `zoom`) | VFX & Transition | Visual Purpose & Background Prompt Cue |
| :-: | :--- | :-: | :--- | :--- | :--- |
| 1 | **Wide Establishing Exterior** | `7-9s` | `X: -45 -> +35`, `zoom: 1.02 -> 1.09` | `mist: 0.65`, `rain: 0.4`, `crossfade` | Sets geography & weather (village gate, misty mountain ridge, rain-slick alley, old train station). |
| 2 | **Approach / Porch / Gate** | `6-8s` | `X: -20 -> +30`, `zoom: 1.06 -> 1.15` | `lampFlicker: 0.85`, `cut` | Moves closer to the threshold: creaking wooden gate, flickering porch bulb, wet veranda tiles. |
| 3 | **Medium Two-Shot Dialogue** | `7-9s` | `X: -15 -> +15`, `zoom: 1.05 -> 1.11` | `mist: 0.35`, `crossfade` | Protagonist talking to caretaker/elder with foreground silhouette framing (pillar/branch). |
| 4 | **Tight Warning Reaction** | `5-7s` | `X: 0 -> 0`, `zoom: 1.16 -> 1.28` | `lampFlicker: 1.1`, `cut` | Tighter crop during ominous warning line; darken tint opacity as tension rises. |
| 5 | **Interior Corridor Depth** | `6-8s` | `X: 0 -> 0`, `Y: +12 -> -8`, `zoom: 1.03 -> 1.16` | `lampFlicker: 1.2`, `mist-wipe` | 1-point perspective narrow hallway, peeling plaster walls, numbered wooden doors, blinking tube light. |
| 6 | **Interior Room Wide (Bedroom / Living / Kitchen)** | `7-9s` | `X: -40 -> +40`, `zoom: 1.04 -> 1.12` | `dustMotes`, `crossfade` | Full interior environment: wooden bedframe, cupboard, desk lamp, rain-streaked glass window, wall calendar. |
| 7 | **Doorway Peek (Claustrophobic Frame)** | `5-7s` | `X: -12 -> +18`, `zoom: 1.12 -> 1.22` | `flashlightSweep: true`, `cut` | Framing from behind a half-open wooden door peering into a dimly lit room or dark landing. |
| 8 | **Under-Door Shadow / Creeping Puddle** | `5-6s` | `X: 0 -> 0`, `Y: +15 -> -10`, `zoom: 1.10 -> 1.24` | `lampFlicker: 0.9`, `black-beat` | Low floor-level angle pointing at the wooden door gap where dark water seeps or shadow feet pause outside. |
| 9 | **Window / Foggy Mirror Reflection** | `6-8s` | `X: -18 -> +18`, `zoom: 1.08 -> 1.20` | `rain: 0.7`, `lightning: 0.8`, `lamp-flicker` | Raindrops sliding down glass pane or steamed bathroom mirror revealing a blurred figure behind. |
| 10 | **Macro Prop Cutaway** | `4-6s` | `X: -10 -> +10`, `zoom: 1.14 -> 1.26` | `dustMotes`, `cut` | Dramatic close-up object that anchors the mystery (mossy brass key, wall clock at 02:14, wet rupiah note, black-framed photo). |
| 11 | **POV Flashlight Sweep** | `6-8s` | `X: -55 -> +55`, `zoom: 1.08 -> 1.16`, `shake: 1.4` | `flashlightSweep: true`, `mist: 0.55`, `cut` | First-person beam sweeping dark attic stairs, forest tree trunks, or empty storage room. |
| 12 | **Dutch-Angle Climax Reveal** | `5-7s` | `X: 0 -> 0`, `zoom: 1.10 -> 1.32`, `dutch: -3.5`, `shake: 3.2` | `lightning: 1.0`, `lightsOutAtSec`, `lamp-flicker` | Tilted Dutch-angle push-in with screen shake and sharp lightning/lamp-out shock right on the cliffhanger or twist! |

---

## 4. Recommended 8-Cut Blueprint for a 65-Second Part

Use this ready-made sequence rhythm when authoring `src/episodes/epXX.ts`:

- **Part 1 (Arrival & Warning — ~65s, 8 cuts):**
  `#1 Wide Exterior (8s)` -> `#2 Approach Porch (7s)` -> `#3 Two-Shot Caretaker (9s)` -> `#4 Tight Warning (7s)` -> `#5 Interior Corridor (8s)` -> `#10 Macro Key/Prop (6s)` -> `#6 Interior Bedroom Wide (10s)` -> `#8 Under-Door Shadow Cliffhanger (10s)`
- **Part 2 (Escalation Inside — ~65s, 8 cuts):**
  `#6 Bedroom Night (8s)` -> `#10 Wall Clock / Prop Cutaway (6s)` -> `#7 Doorway Peek (8s)` -> `#5 Flickering Corridor (8s)` -> `#11 POV Flashlight Sweep (9s)` -> `#9 Window / Mirror Reflection (9s)` -> `#4 Tight Reaction (7s)` -> `#12 Dutch-Angle Climax Cliffhanger (10s)`
- **Part 3 (Confrontation & Cold Dawn Twist — ~65s, 8 cuts):**
  `#12 Dutch-Angle Terror Resume (7s)` -> `#11 Panic Escape Flashlight (8s)` -> `#5 Corridor Flight (7s)` -> `#2 Burst Out Doorway (7s)` -> `#1 Cold Dawn Exterior (9s)` -> `#3 Two-Shot Local Reveal (9s)` -> `#10 Final Proof Macro Cutaway (8s)` -> `#6/9 Haunting Final Echo (10s)`

---

## 5. Dual-Aspect (`9:16` + `16:9`) Safe Composition Rule

Because every episode renders BOTH `1080x1920` (Shorts/TikTok/Reels) and `1920x1080` (YouTube Long-Form) from the same scene specs:
- Place the primary visual anchor (doorway, bed, window, macro object) near `focusX` (typically `760..1160` in `1920` canonical space).
- `HybridCinemaStage` automatically crops and centers `backdropImage` smoothly around `focusX` with generous bleed (`scale >= 1.24` in `9:16` plus subtle overscan when `dutchAngleDeg !== 0`) so angled tilts and camera shake NEVER expose black edges.
