---
name: dodit-film-skills
description: >-
  End-to-end AI 2D Hybrid Cinema storytelling & folk-horror film studio
  pipeline ("DODIT Film Skills v1.1"). Use when the user asks to create
  serialized vertical short films (3 parts + 1 full movie in 9:16 and 16:9),
  generate multi-character Indonesian voiceovers and AI sound effects via
  OpenRadio API or ElevenLabs v4, build multi-angle Remotion 2D animations
  (Hybrid AI painterly scene backdrops + animated silhouette rigs + 12-shot
  variety catalog + rain/fog/lightning/flashlight VFX + progressive centered
  subtitles + auto Frame-0 covers), render Full HD MP4s and thumbnails, or
  configure 5-platform automated daily publishing (YouTube Shorts & Long-form
  with auto thumbnail, TikTok, Instagram Reels, Threads, and Facebook Page).
---

# DODIT Film Skills — Autonomous 2D Animation Film Studio

Turn any AI coding agent into an automated end-to-end 2D silhouette film production studio. Given a story idea, local urban legend, or channel niche, produce a complete serialized episode package:

- **3 Serialized Vertical Videos (`1080×1920`, ~60–75s each):** Part 1, Part 2, Part 3 (Shorts / TikTok / IG Reels / Threads / FB Reels)
- **1 Full Story Vertical (`1080×1920`, ~3–4 min):** Stitched complete episode with intro, chapter cards, and outro
- **1 Full Story Widescreen (`1920×1080`, ~3–4 min):** Cinematic YouTube long-form episode
- **4 High-CTR Posters:** 1 YouTube Thumbnail (`1280×720`) + 3 Vertical Covers (`1080×1920`), embedded automatically on Frame 0–2 of every MP4
- **5-Platform Upload Kit & Automated Daily Scheduler:** Google Drive + Zapier Durable Workflow + Buffer + YouTube Auto-Thumbnail

---

## Core Production Standards (Mandatory)

Always enforce these production rules unless the user explicitly overrides them:

1. **Natural Spoken Language (100% Natural Indonesian Default):** Write all narration and dialogue in natural, conversational Bahasa Indonesia (or the user's primary target language). Avoid mixing regional dialects inside TTS dialogue unless the user supplies custom voice recordings, so AI voice intonation stays completely human and never robotic.
2. **Voice-First Audio Mix (`sfxGain = 0.5`):** Keep narration/dialogue voiceover at `1.0` and mix ambient beds & localized SFX at **50% level** (`ambient <= 0.12`, `sfx <= 0.38`) so speech is never drowned out.
3. **High Visual Variety & Hybrid Cinema Mode (Anti-Boring Directing):** Never hold a single static angle longer than 8-9 seconds. Direct **7-9 distinct scene cuts per 1-minute Part** alternating across the 12-Shot Catalog (`Wide Exterior -> Approach Porch -> Two-Shot -> Interior Corridor -> Interior Bedroom/Room -> Doorway Peek -> Under-Door Shadow -> Window/Mirror Reflection -> Macro Prop Cutaway -> POV Flashlight -> Dutch-Angle Climax`). Prefer **Hybrid Cinema Mode** (cohesive style-locked AI painterly 2D room/exterior backdrops animated via `HybridCinemaStage.tsx` with 2.5D Ken Burns, animated SVG silhouettes, rain/fog/lightning/flashlight VFX, and varied cut transitions) over flat pure-vector scenes.
4. **Progressive Centered Subtitles (Zero Pile-Up):** Display captions progressively word-by-word in short breathable chunks (max 4–5 words in `9:16`, max 8 words in `16:9`), centered horizontally, synchronized to exact per-line millisecond timestamps.
5. **Automatic Cover / Thumbnail Embedding:** Always render thumbnails **first**, copy them into `public/thumbnails/epXX/`, and place the designed cover on **Frames 0–2 (`~0.12s`)** of each MP4 (`fadeIn={false}` on Scene 1) so TikTok, Instagram Reels, Threads, Facebook, and YouTube Shorts automatically use the designed cover on profile grids without manual replacement. Pair with YouTube API `upload_video_thumbnail` for `16:9` long-form videos.
6. **Visual QA Gate Before Final Render:** Always render still previews (`renderStill`) of key scenes and all 4 thumbnails and visually inspect them before rendering Full HD MP4s. Verify every output MP4 with `ffprobe` (resolution, 24fps, duration, video+audio streams).
7. **Security Hygiene:** Never hardcode API keys, OAuth tokens, or personal account IDs into source files. Always read secrets from environment variables (e.g. `OPENRADIO_API_KEY`).

---

## Production Pipeline (Execute in Order)

### Phase 1 — Channel Bootstrap & Story Architecture
Load [references/script-and-audio-guide.md](./references/script-and-audio-guide.md) when planning a new channel or episode.
1. Ask or confirm the user's **brand name**, **handle**, **recurring protagonist**, and **story premise/region**.
2. If the project workspace does not exist yet, scaffold a Remotion TypeScript studio (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `react`, `typescript`).
3. Write a tight 3-Part serialized script with strong hooks, rising tension, cliffhangers at the end of Part 1 and Part 2, and a memorable plot twist in Part 3. Save `episodes/epXX-<slug>/SCRIPT.md` and `episodes/epXX-<slug>/openradio_manifest.json` (model from [templates/manifest.example.json](./templates/manifest.example.json)).

### Phase 2 — Multi-Character Voiceover, AI SFX & Procedural Soundscape
1. Synthesize line-by-line voiceovers (`part1.mp3`, `part2.mp3`, `part3.mp3`), AI sound effects (`sfx-v1`), and exact millisecond timings (`src/episodes/epXX-sync.json`) using [scripts/openradio-tts.mjs](./scripts/openradio-tts.mjs):
   ```bash
   OPENRADIO_API_KEY="<user-key>" node scripts/openradio-tts.mjs episodes/epXX-<slug>/openradio_manifest.json
   ```
   *(If the user supplies pre-recorded MP3s instead of OpenRadio, measure exact durations with `ffprobe` and detect speech beats with `ffmpeg silencedetect`.)*
2. Generate copyright-free stereo ambient beds tailored to the episode's setting using [scripts/soundscape-template.py](./scripts/soundscape-template.py) (Python stdlib only, zero external dependencies).
3. Inspect the generated `part1..3.mp3` audio and `epXX-sync.json` to confirm natural pacing and zero pronunciation artifacts.

### Phase 3 — Thumbnail Generation First (Enables Auto Frame-0 Covers)
1. Generate a clean, text-free 16:9 painterly folk-horror background illustration keeping the **left 38%** dark/uncluttered (for YouTube title typography) and the **bottom-right corner** dark/clear (for YouTube's duration badge).
2. Composite 4 cohesive assets in Remotion (`1280×720` YouTube thumbnail + 3 `1080×1920` Part covers) and visually inspect every JPEG.
3. Copy the verified JPEGs into `public/thumbnails/epXX/` so Phase 4 automatically embeds them on Frames 0–2 of each MP4.

### Phase 4 — Hybrid Cinema 2D Film Assembly & QA
Load [references/visual-and-subtitle-engine.md](./references/visual-and-subtitle-engine.md) and [references/cinematic-shot-catalog.md](./references/cinematic-shot-catalog.md) before authoring scenes, backdrops, rigs, or cameras.
1. Bootstrap or extend the Remotion engine using the starter components in [templates/remotion-engine/](./templates/remotion-engine/) (`types.ts`, `HybridCinemaStage.tsx`, `SubtitleOverlay.tsx`).
2. Generate **6-10 style-locked, text-free, character-free 16:9 painterly scene backgrounds** covering the episode's distinct rooms, corridors, exteriors, and macro close-ups (`public/scenes/epXX/`), OR combine them with custom SVG silhouette rigs & environments.
3. Author `src/episodes/epXX-<slug>.ts` with **7-9 scene cuts per Part** following the 12-Shot Catalog (alternating wide/medium/interior/macro/POV/Dutch-angle climax), relative camera pan deltas (`startX`/`endX` around `-70..+70`, NEVER absolute pixel coordinates), varied `transitionType` (`cut`, `crossfade`, `lamp-flicker`, `mist-wipe`, `black-beat`), progressive captions aligned to `epXX-sync.json`, `sfxGain: 0.5`, and `coverImageFile` paths.
4. Run `npx tsc --noEmit` to verify zero TypeScript errors.
5. Render 6-8 keyframe PNG previews (`renderStill`) covering every new room/angle and inspect them visually. Fix any overlap, framing, or subtitle wrapping defects before rendering final videos.

### Phase 5 — Batch Full HD Render & Stream Verification
1. Render all 5 MP4s via `@remotion/renderer` (`codec: "h264"`, `audioCodec: "aac"`, `audioBitrate: "192k"`, `crf: 18`, `pixelFormat: "yuv420p"`, `24fps`):
   - `epXX_part1_9x16.mp4` (`1080×1920`, `< 180s` for YouTube Shorts)
   - `epXX_part2_9x16.mp4` (`1080×1920`, `< 180s`)
   - `epXX_part3_9x16.mp4` (`1080×1920`, `< 180s`)
   - `epXX_full_9x16.mp4` (`1080×1920`)
   - `epXX_full_16x9.mp4` (`1920×1080`)
2. Run `ffprobe` on all 5 MP4s to confirm non-zero size, exact dimensions, `24/1` fps, and both video + audio streams.

### Phase 6 — 5-Platform Upload Kit & Automated Daily Scheduling
Load [references/auto-publish-5-platform.md](./references/auto-publish-5-platform.md) when generating metadata or setting up auto-upload.
1. Generate `episodes/epXX-<slug>/UPLOAD_KIT_EPXX.md` from [templates/upload-kit.template.md](./templates/upload-kit.template.md) ensuring **every YouTube title is strictly ≤ 100 characters**.
2. Deploy or update the user's 5-platform Zapier Durable Workflow from [templates/zapier-workflow.template.ts](./templates/zapier-workflow.template.ts) (supporting `_YYYYMMDD` daily scheduling tags, automatic `epXX` metadata presets, and YouTube `upload_video_thumbnail`).
3. Upload thumbnails (`epXX_thumb_16x9.jpg`, `epXX_cover_part1..3.jpg`) and dated MP4s (`_YYYYMMDD`) to the user's Google Drive trigger folder at **1 episode per day** (`08:00`, `13:00`, `17:00`, `20:00 WIB`), respecting Buffer Free's 10-scheduled-posts-per-channel quota.
4. Verify live Zapier runs and Buffer scheduled timestamps before reporting completion.
