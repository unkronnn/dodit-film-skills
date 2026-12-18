# Scriptwriting & Multi-Character Audio Production Guide

## 1. Serialized 3-Part + Full Movie Formula

Every episode is engineered so each Part works both as a standalone viral vertical video (`60–75s`, safely under YouTube Shorts' 180s limit) AND stitches seamlessly into a `3–4 min` Full Story movie.

| Part | Target Length | Narrative Function | Ending Beat |
| :--- | :---: | :--- | :--- |
| **Part 1** | `58–70s` | Hook location (first 3 sec) → Protagonist arrives → Caretaker/Elder delivers eerie warning | Sudden supernatural trigger / cliffhanger |
| **Part 2** | `60–75s` | Protagonist investigates → Escalating sensory dread (sounds, shadows, impossible space) → Direct entity confrontation | Freezing climax cliffhanger |
| **Part 3** | `60–75s` | Survival till dawn / escape → Daytime conversation reveals terrifying backstory → **Physical evidence plot twist** | Haunting lingering final image |

### Natural Language Rule (Critical for Human-Sounding AI TTS)
- Write **100% natural, everyday Bahasa Indonesia** for all narration and character lines (unless the user explicitly provides human voice acting or requests another language).
- **Avoid heavy regional dialect text in TTS** — modern multilingual neural models sound remarkably human in standard/conversational Indonesian, whereas dialectal spelling often introduces robotic prosody.
- Keep local identity rich through **authentic place names, landmarks, local food/architecture, respectful forms of address** (*Mas, Pak, Bu, Mbah*), and culturally grounded soundscapes.
- Keep individual manifest lines concise (1–2 sentences per line) so per-line millisecond sync stays laser-accurate.

---

## 2. Recommended ElevenLabs v4 Voices (via OpenRadio API v1)

Verified native-cadence Indonesian voices available on `https://openradio.io/api/v1` (`model_id: "eleven_v4"`):

| Role | Preset Key | OpenRadio `voice_id` | Voice Character |
| :--- | :--- | :--- | :--- |
| **Narator Utama** | `narator` | `elevenlabs_DhviVjyyzzz1RNaMeBsF` | Restu — warm, calm, hypnotic Indonesian storyteller |
| **Sesepuh / Penjaga / Suara Mistis** | `sesepuh` | `elevenlabs_IMaRqUzeNVCT6ks9SI4Y` | Bambang — raspy, mature, breathy Javanese-Indonesian tone |
| **Protagonis / Teman Pria** | `protagonis` / `dodit` | `elevenlabs_9xbpr4eAs6X2XRr5hfZ3` | Ucan — natural mid-20s warm conversational Indonesian male (no robotic hiss) |
| **Teman Pendamping Pria** | `companion` | `elevenlabs_YfJ5oZ4aBgYs5gWJva1W` | Budi — assertive, punchy young Indonesian male |
| **Ibu Warung / Karakter Wanita** | `wanita` | `elevenlabs_RbNgJzKAV7jpYJNtCBpj` | Citra — gentle, expressive native Indonesian female |

Inline ElevenLabs v4 performance tags that work well with `eleven_v4`:
- `[slows down]` — slow ominous warnings
- `[whispers]` — chilling eerie whispers
- `[nervous]` / `[breathless]` — tense protagonist reactions
- `[shocked]` — dramatic plot-twist revelations

---

## 3. Audio Mixing Standard (`SFX 50% Rule`)

Never let ambient beds or sound effects bury spoken narration:

- **Voiceover (`part1..3.mp3`):** Loudness normalized to `-16 LUFS`, rendered in Remotion at `volume={1.0}`.
- **Global `sfxGain`:** Locked at **`0.5`** in `EpisodeSpec`.
- **Ambient Bed (`ambient_part1..3.wav`):** Effective mix `0.12` (fading smoothly to `0.015` at part end).
- **Localized SFX (`door_knock`, `window_tap`, `footsteps`, `water`):** Effective mix `0.15–0.38` (never above `0.42`).
- **Intro / Chapter Gong / Outro Stingers:** Effective mix `0.22–0.26`.

---

## 4. OpenRadio Cost & Caching Best Practice

- `scripts/openradio-tts.mjs` automatically caches raw line MP3s under `episodes/<ep>/audio/_segments/` and SFX under `public/audio/<ep>/sfx/`.
- Re-running the script after editing a single line only regenerates changed files without wasting credits.
- Typical full 3-part episode + 4 AI SFX uses ~`4,000–5,000` OpenRadio credits.
