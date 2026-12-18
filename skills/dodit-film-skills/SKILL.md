---
name: dodit-film-skills
description: >-
  End-to-end AI 2D Hybrid Cinema storytelling & folk-horror film studio
  pipeline ("DODIT Film Skills v2.1"). Use when the user asks to create
  serialized vertical short films (3 parts + 1 full movie in 9:16 and 16:9),
  generate multi-character voiceovers and AI sound effects (OpenRadio API or
  ElevenLabs v4), batch-generate style-locked varied-angle scene backdrops
  (Gemini Nano Banana 2.1 / OpenAI / built-in image tool), build fast-paced
  multi-plane Remotion 2.5D animations (6 Visual Style Packs, 12 Mood Palettes,
  16-Shot Catalog, 8 camera angles, 11 eased camera presets, 8 active
  transitions, motion-video hero clip slots, 7 human-scale foreground framers,
  optical LED flashlight & volumetric VFX pack, 10 biomechanical & rear-3/4
  perspective silhouette rigs with medium/closeup camera framing, progressive
  centered subtitles, auto Frame-0 covers), audit visual variety before
  rendering, or configure 5-platform automated daily publishing.
---

# DODIT Film Skills v2.1 — Autonomous 2D Hybrid Cinema Studio

Turn any AI coding agent into an end-to-end animated storytelling studio. Given a story idea, local urban legend, historical mystery, or channel niche, produce a complete serialized episode package:

- **3 Serialized Vertical Videos (`1080×1920`, ~60–75s each):** Part 1, Part 2, Part 3 (Shorts / TikTok / IG Reels / Threads / FB Reels)
- **1 Full Story Vertical (`1080×1920`, ~3–4 min):** Stitched complete episode with intro, chapter cards, and outro
- **1 Full Story Widescreen (`1920×1080`, ~3–4 min):** Cinematic YouTube long-form episode
- **4 High-CTR Posters:** 1 YouTube Thumbnail (`1280×720`) + 3 Vertical Covers (`1080×1920`), embedded automatically on Frames 0–2 of every MP4
- **5-Platform Upload Kit & Automated Daily Scheduler:** Upload metadata + Zapier Durable Workflow template (or self-hosted publisher)

---

## Core Production Standards (Mandatory)

Always enforce these standards unless the user explicitly overrides them:

1. **Natural Spoken Language:** Write narration and dialogue in natural, conversational Bahasa Indonesia (or the user's requested language). Avoid mixing regional dialects inside TTS dialogue unless the user supplies custom voice recordings, so AI intonation stays natural.
2. **Voice-First Audio Mix (`sfxGain = 0.5`):** Keep voiceover at `1.0` and mix ambient beds & localized SFX at **50%** (`ambient <= 0.12`, `sfx <= 0.38`) so speech is never drowned out.
3. **Anti-Slideshow Visual Directing (v2.0 Mandatory):**
   - Never hold a single static shot longer than **5.5–6.0 seconds** (hard limit `6.5s`). Direct **10–14 distinct cuts per 60-second Part** (`3.0–5.5s` per cut).
   - Generate **12–18 unique style-locked backdrops** per 3-Part episode via `scripts/generate-scenes.mjs` (or your agent's image generator tool using `--export-prompts`). **Do NOT silently fall back to pure-SVG flat shapes** unless the user explicitly requests SVG-only mode or has zero image generation option after being asked.
   - Maintain **≥ 70% hybrid backdrop coverage** (`backdropImage` or 3–5s `backdropVideo` hero clips for opening hook & climax). Never recycle a single backdrop more than 2–3× across an episode, and **never repeat the same `backdropImage` or `shotType` back-to-back**.
   - Vary **camera angles** (`cameraAngle`: at least 5 of the 8 angles per episode — `eye-level`, `low-angle`, `high-angle`, `birds-eye`, `over-the-shoulder`, `dutch-tilt`, `through-gap`, `extreme-macro`), **mood palettes** (at least 3 of the 12 moods per Part), **eased `camera.preset` motions** (never 3 identical directions in a row), **8 `transitionType` entries**, **foreground occlusion framers**, and **atmospheric VFX**.
4. **Cinematic Camera Blocking, Perspective Gait & Optical Lighting (v2.1 Mandatory):**
   - **Never place sideways `"walk"` silhouettes moving across receding roads, corridors, or staircases.** Use rear-3/4 `"walk-away"` or `"climb-away"` paired with smooth perspective scaling (`scale` → `endScale`) aligned strictly onto the actual walkway/steps (never hovering over gutters or bushes).
   - **Frame dialogue & reaction shots like real cinema (`framing: "medium"` or `"closeup"`):** For `two-shot-dialogue`, `tight-reaction`, and `over-the-shoulder`, frame actors waist-up (`y ≈ 1345–1365`, `scale ≈ 2.72–2.82`) or chest-up (`y ≈ 1380–1390`, `scale ≈ 3.05–3.20`) so feet exit cleanly below the frame and floating ground shadows auto-hide — never drop miniature full-body cutouts onto bushes or uneven ditches.
   - **Match door & environment scale + costume continuity:** Match human heights to `70–79%` of painted or foreground doorway heights (waist near doorknob), set `noPack: true` for village/indoor/urban settings (reserve hiking carriers for mountain episodes), and verify that handheld flashlights (`HandheldFlashlightProp`) and POV `flashlightSweep` cast optical screen-blended LED pools rather than flat geometric triangles.
5. **Pick a Distinct Visual Style Pack:** Choose 1 of the 6 Style Packs (`kabut-nusantara`, `noir-ink-rain`, `sepia-archive`, `vhs-found-footage`, `graphic-chiaroscuro`, `dusk-folklore`) matching the channel's genre — never force every story into dark moss-green. Override `stylePack` per scene for flashbacks or found-footage clips.
6. **Progressive Centered Subtitles:** Display captions progressively word-by-word in short breathable chunks (max 5 words in `9:16`, max 8 in `16:9`), centered horizontally, synchronized to exact millisecond line timestamps.
7. **Automatic Frame 0–2 Cover Embedding:** Render thumbnails **first**, copy them to `public/thumbnails/epXX/`, and let `EpisodeRenderer` place them on Frames 0–2 (`fadeIn={false}` on Scene 1).
8. **Automated Visual Audit + Still QA Gate:** Before rendering Full HD MP4s, run `scripts/audit-visuals.mjs` (fix all `[ERR]`, target **Score ≥ 85/100**), run `npx tsc --noEmit`, and visually inspect 6–8 rendered keyframe PNG stills + all 4 thumbnails. Verify final MP4s with `ffprobe`.
9. **Security Hygiene:** Never hardcode API keys, OAuth tokens, or personal account IDs into source files. Always read secrets from environment variables (`OPENRADIO_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`).

---

## Production Pipeline (Execute in Order)

### Phase 1 — Channel Bootstrap, Style Pack & Story Architecture
Load [references/script-and-audio-guide.md](./references/script-and-audio-guide.md) and [references/visual-style-packs.md](./references/visual-style-packs.md).
1. Confirm the user's **brand name**, **handle**, **recurring protagonist**, **story premise/genre**, and preferred **Style Pack** (`kabut-nusantara`, `noir-ink-rain`, `sepia-archive`, `vhs-found-footage`, `graphic-chiaroscuro`, or `dusk-folklore`).
2. If no Remotion studio exists yet, scaffold a Remotion TypeScript workspace (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `react`, `typescript`) and copy the entire [templates/remotion-engine/](./templates/remotion-engine/) folder into `src/engine/`.
3. Write a tight 3-Part serialized script with a sharp 3-second hook, escalating suspense, cliffhangers ending Parts 1 and 2, and a memorable twist in Part 3. Save `episodes/epXX-<slug>/SCRIPT.md` and `openradio_manifest.json` (from [templates/manifest.example.json](./templates/manifest.example.json)).

### Phase 2 — Multi-Character Voiceover, AI SFX & Procedural Soundscape
1. Synthesize line-by-line voiceovers (`part1..3.mp3`), AI SFX, and exact millisecond timings (`src/episodes/epXX-sync.json`) using [scripts/openradio-tts.mjs](./scripts/openradio-tts.mjs):
   ```bash
   OPENRADIO_API_KEY="<user-key>" node scripts/openradio-tts.mjs episodes/epXX-<slug>/openradio_manifest.json
   ```
   *(If the user provides pre-recorded MP3s, measure durations with `ffprobe` and detect speech beats with `ffmpeg silencedetect`.)*
2. Generate copyright-free stereo ambient beds tailored to the setting using [scripts/soundscape-template.py](./scripts/soundscape-template.py).

### Phase 3 — Thumbnail Generation First (Enables Auto Frame-0 Covers)
1. Generate a clean, text-free 16:9 hero poster illustration (keeping the **left 38%** dark for YouTube title text and the **bottom-right corner** clear for the duration badge).
2. Composite 4 cohesive posters (`1280×720` YouTube thumbnail + 3 `1080×1920` Part covers) and visually inspect every JPEG.
3. Copy verified JPEGs into `public/thumbnails/epXX/`.

### Phase 4 — Style-Locked Scene Generation & Hybrid 2.5D Assembly
Load [references/visual-and-subtitle-engine.md](./references/visual-and-subtitle-engine.md) and [references/cinematic-shot-catalog.md](./references/cinematic-shot-catalog.md).
1. Author `episodes/epXX-<slug>/scenes-manifest.json` with **12–18 distinct scenes** modeled on [templates/scenes-manifest.example.json](./templates/scenes-manifest.example.json), mixing at least 5 `cameraAngle` values and 4+ `mood` palettes.
2. Audit the manifest before spending image credits:
   ```bash
   node scripts/audit-visuals.mjs episodes/epXX-<slug>/scenes-manifest.json
   ```
3. Generate all scene backdrops into `public/scenes/epXX/`:
   ```bash
   # Gemini Nano Banana 2.1 (or --provider=openai, or --export-prompts for built-in image tools)
   GEMINI_API_KEY="<user-key>" node scripts/generate-scenes.mjs episodes/epXX-<slug>/scenes-manifest.json
   ```
   *(Optional hero polish: generate 2–4 muted 3–5s image-to-video MP4 clips for the opening hook and climax and wire them via `scene.backdropVideo`.)*
4. Author `src/episodes/epXX-<slug>.ts` using `EpisodeSpec` from `src/engine/types.ts`:
   - **10–14 cuts per Part** (`3.0–5.5s` each), alternating `shotType`, `cameraAngle`, `mood`, `camera.preset`, and `transitionType`.
   - Use `foreground` occlusion frames, layered VFX (`rainOnGlass`, `particles`, `swingingLamp`, `godRaysIntensity`, `heartbeatIntensity`, `glitchAtSec`), and `overlay` (`locationChyron`, `timestamp`, `hookText`) purposefully.
   - Anchor `captions` to exact millisecond boundaries in `epXX-sync.json`, set `sfxGain: 0.5`, and set `coverImageFile`.
   - Keep `camera.startX` / `endX` as small relative deltas (`-75..+75`), never absolute pixel coordinates.
5. Run the **mandatory pre-render audit & QA gate**:
   ```bash
   node scripts/audit-visuals.mjs src/episodes/epXX-<slug>.ts --public=public
   npx tsc --noEmit
   ```
   Fix all `[ERR]` findings before rendering.
6. Render 6–8 keyframe PNG previews (`renderStill`) across distinct rooms, angles, and both `9:16` / `16:9` aspects and inspect them visually.

### Phase 5 — Batch Full HD Render & Stream Verification
1. Render all 5 MP4s via `@remotion/renderer` (`h264`, `aac` `192k`, `crf: 18`, `yuv420p`, `24fps`):
   - `epXX_part1_9x16.mp4`, `epXX_part2_9x16.mp4`, `epXX_part3_9x16.mp4` (`1080×1920`, `< 180s` for Shorts)
   - `epXX_full_9x16.mp4` (`1080×1920`)
   - `epXX_full_16x9.mp4` (`1920×1080`)
2. Verify every MP4 with `ffprobe` (non-zero size, exact resolution, `24/1` fps, video + audio streams).

### Phase 6 — 5-Platform Upload Kit & Automated Daily Scheduling
Load [references/auto-publish-5-platform.md](./references/auto-publish-5-platform.md).
1. Generate `episodes/epXX-<slug>/UPLOAD_KIT_EPXX.md` from [templates/upload-kit.template.md](./templates/upload-kit.template.md) ensuring every YouTube title is **≤ 100 characters**.
2. Deploy or update the user's 5-platform Zapier Durable Workflow from [templates/zapier-workflow.template.ts](./templates/zapier-workflow.template.ts) (use staggered off-the-hour WIB slots such as `08:07`, `13:11`, `17:13`, `20:17` and retry backoff to avoid `:00` global YouTube API throttling, plus Just-In-Time waiting if uploading bulk batches on Buffer Free).
3. Verify live scheduled runs and timestamps before reporting completion.
