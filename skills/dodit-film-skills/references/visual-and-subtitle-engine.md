# Visual Direction, Hybrid Cinema Engine & Subtitle Guide (v1.1)

> Also read [cinematic-shot-catalog.md](./cinematic-shot-catalog.md) for the complete 12-Shot Variety Catalog, style-locked AI painterly scene prompts, and 8-cut Part rhythm, and copy starter components from [templates/remotion-engine/](../templates/remotion-engine/).

## 1. Visual Aesthetic ("Kabut Nusantara" Hybrid 2D Cinema)

- **Hybrid Visual Architecture (v1.1 Default):** Combine rich, style-locked **AI painterly 2D dark-folklore room/exterior backgrounds** (`backdropImage` inside `HybridCinemaStage.tsx`) with **animated 2D silhouette characters, dynamic practical lighting, rain streaks, drifting mist, storm lightning, sweeping flashlight cones, Dutch tilt (`dutchAngleDeg`), and varied cut transitions (`cut`, `lamp-flicker`, `mist-wipe`, `black-beat`)**. Pure SVG environments remain supported for lightweight scenes or foreground framing overlays.

- **Color Contrast Principle:** Pair cool moonlit atmospheric mist (slate-indigo, moss-teal, sulfur-emerald, or cold dawn fog) against a single warm tungsten focal light (lantern, flickering porch bulb, flashlight cone, bedroom lamp, cigarette ember).
- **Depth Separation:**
  - Front limbs & foreground silhouettes: deep obsidian ink (`#050908`)
  - Back limbs: muted misty slate (`#1c2c26`) so walking/gesturing poses read crisply
  - Far background layers: subtle blur (`kelir-far-blur`) + slower parallax (`0.18x`)
  - Foreground framing leaves/pillars: faster parallax (`1.15x`)

---

## 2. Multi-Angle Pacing Rule (Anti-Boring Directing)

Viewers on TikTok, Reels, and Shorts drop off if a static wide frame sits unchanged for 15–20 seconds. Structure every **60–70s Part** into **7–9 distinct scene cuts** (`5–9 seconds` per cut):

1. **Wide Establishing Exterior (`0–8s`):** Location landmark, sky/moon, weather, protagonist entering frame.
2. **Approach / Medium Exterior (`8–15s`):** Porch, gate, bridge, or doorway; flickering light detail.
3. **Character Two-Shot (`15–23s`):** Protagonist meeting caretaker/local; expressive silhouette action (handing key, pointing, smoking kretek).
4. **Tight Reaction / Warning Close-Up (`23–31s`):** Tighter zoom (`1.15 -> 1.25`) + mood shift darker during warning dialogue.
5. **Interior Architecture Shot (`31–39s`):** Step inside! Hallway, staircase, wooden bedroom, dining table, bathroom faucet, or window wall.
6. **Prop / Detail Cutaway (`39–47s`):** Dramatic macro shot (creeping puddle under door, ticking wall clock, dripping brass key, wet banknote on seat, black-framed photo).
7. **POV / Suspense Shot (`47–56s`):** Flashlight beam cutting through mist, shadows moving behind curtains or glass.
8. **Climax / Twist Reveal (`56–65s`):** Camera push-in + subtle screen shake (`shakeIntensity: 2–4`) + chilling silhouette reveal.

---

## 3. Critical Remotion Camera & Viewport Rules

### Rule A — Camera Pan Uses Relative Deltas (NEVER Absolute Coordinates!)
`KelirStage` computes the SVG `viewBox` as:
```ts
const vx = baseViewX + (viewW - effW) / 2 + camX + shakeX;
const vy = baseViewY + (viewH - effH) / 2 + camY + shakeY;
```
- Use **`focusX`** (`0..1920`) to center the `9:16` vertical viewport horizontally on your subject.
- Keep **`camera.startX` / `camera.endX`** as small relative pan deltas (`-70` to `+70`), and **`startY` / `endY`** between `-45` and `+45`. Passing `960` into `startX` pushes the entire scene off-screen!

### Rule B — Full-Bleed Interior Backgrounds for `9:16` Vertical
In `9:16` mode, `baseViewY` extends to `-190` above `y=0` and past `y=1080` at the bottom. Every interior scene (`corridor`, `bedroom`, `room-window`) MUST start its background wall `<rect>` at `x={-260} y={-360} width={2440} height={1820}` so no sky gap leaks above the ceiling!

### Rule C — Signage Placement Clearance
Never place floating wooden/metal signs around `y=550–700` where standing actor heads (`y≈620–680`) overlap the text. Mount signs high (`y=460–515`) above character heads.

---

## 4. Progressive Word-by-Word Centered Subtitles

To keep subtitles clean, readable, and never stacked:
- Split every caption cue into short chunks (**max 5 words** in `9:16`, **max 8 words** in `16:9`).
- Estimate word onset proportionally across `cue.startSec..cue.endSec` (anchored to the exact per-line boundaries in `epXX-sync.json`).
- **Render only mounted words (`currentTimeSec >= word.startSec - 0.03`)** inside a centered flex container (`justifyContent: "center"`) so partial lines remain strictly centered instead of drifting left.
- Highlight the currently spoken word with warm luminance while previous words in the chunk stay crisp ivory.

---

## 5. Automatic Frame 0–2 Cover Embedding

Social APIs (Buffer for TikTok/IG Reels/Threads, Facebook Pages API, and YouTube Shorts) default profile grid covers to **Frame 0** of the uploaded video.

1. Render all 4 episode thumbnails (`01_thumbnail_youtube_1280x720.jpg` + `02..04_cover_part1..3_9x16.jpg`) **before** rendering MP4s.
2. Copy them into `public/thumbnails/epXX/`.
3. Wire `coverImageFile` on each `PartSpec` and `fullCoverVerticalFile` / `fullThumbnailHorizontalFile` on `EpisodeSpec`.
4. Render the cover poster on `<Sequence from={0} durationInFrames={3}>` and disable fade-in (`fadeIn={false}`) on the opening scene so Frame 0 is 100% sharp poster art with zero black flash.

---

## 6. Mandatory Visual QA Before Batch Rendering

Before running `renderMedia` for 5 full MP4s:
1. Render 6–8 keyframe PNG stills (`renderStill`) covering every new environment, rig, close-up, and both `9:16` and `16:9` aspects.
2. Visually inspect EVERY PNG and all 4 thumbnail JPEGs.
3. Verify: zero overlapping signage, zero ceiling gaps, centered subtitles, crisp contrast, clean bottom-right corner on the `1280×720` YouTube thumbnail.
4. After full MP4 render, run `ffprobe` on every MP4 to verify resolution, `24/1` fps, duration, and both video + audio streams.
