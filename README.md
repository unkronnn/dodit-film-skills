<div align="center">

<img src="./assets/banner.jpg" alt="DODIT Film Skills: Autonomous 2D Silhouette Film Studio Agent Skill" width="100%" />

<br />

# DODIT Film Skills

**Autonomous 2D Silhouette Storytelling & Film Studio Pipeline for AI Coding Agents**

Ubah satu ide cerita daerah, horor lokal, misteri, atau fiksi bersambung menjadi **3 video pendek vertikal (9:16)**, **1 film penuh vertikal (9:16)**, **1 film penuh widescreen (16:9)**, **4 poster cover otomatis**, dan **jadwal upload otomatis ke 5 platform sosmed** langsung dari AI coding agent kamu.

[![License: MIT](https://img.shields.io/badge/License-MIT-F5B742?style=for-the-badge)](./LICENSE)
[![Release](https://img.shields.io/badge/Release-v2.1.0-D9822B?style=for-the-badge)](https://github.com/unkronnn/dodit-film-skills/releases)
[![Agent Skills](https://img.shields.io/badge/Standard-Agent%20Skills-1F4E3D?style=for-the-badge)](./skills/dodit-film-skills/SKILL.md)
[![Works With](https://img.shields.io/badge/Works%20With-Antigravity%20%7C%20Claude%20Code%20%7C%20Cursor%20%7C%20Codex-111815?style=for-the-badge)](#instalasi-cepat)
[![Author](https://img.shields.io/badge/By-%40unkronnn%20%7C%20DODIT%20IDN-0E231D?style=for-the-badge)](https://github.com/unkronnn)

[Instalasi Cepat](#instalasi-cepat) · [Cara Kerja Pipeline](#cara-kerja-pipeline) · [Contoh Prompt](./examples/starter-prompts.md) · [Struktur Skill](#struktur-repository) · [FAQ](#faq)

</div>

---

> **English Summary:** `dodit-film-skills` is a free, open-source Agent Skill (MIT) built by [Syukron Maulana (`@unkronnn`)](https://github.com/unkronnn) for the [`@doditidn`](https://github.com/unkronnn) serialized 2D storytelling pipeline. Install it in Antigravity, Claude Code, Cursor, Codex, or OpenCode to automate scriptwriting, multi-character voiceover & AI SFX synthesis (OpenRadio / ElevenLabs v4), multi-angle 2D silhouette Remotion rendering with progressive centered subtitles and Frame-0 embedded covers, thumbnail generation, and 5-platform daily auto-publishing (YouTube, TikTok, Instagram Reels, Threads, and Facebook Page).

---

## Baru di v2.1.0: Camera Blocking Sinematik, Gait Biomekanis & Optical LED Flashlight

Update **`v2.1.0`** (melanjutkan rombak variasi visual **`v2.0.0`**) memperbaiki langsung realisme kamera, animasi karakter, proporsi pintu/hantu, dan pencahayaan senter:

| Upgrade v2.1.0 | Sebelumnya (`v2.0.0`) | Sekarang (`v2.1.0`) |
| :--- | :--- | :--- |
| **Jalan & Naik Tangga** | Siluet profil samping berjalan menyamping kaku di atas tangga/jalan | **Rear-3/4 `walk-away` & `climb-away`** + `endScale` perspektif kedalaman + **gait biomekanis lutut tekuk, sendi bulat & z-order lentera bebas tembus kaki** |
| **Senter POV & Tangan** | Segitiga datar transparan / batang gelap tanpa cahaya | **Optical LED Flashlight Engine**: *darkness cutout mask*, hotspot LED melingkar konsentris + *mist scatter* + partikel debu bercahaya & lens flare di tangan |
| **Framing Kamera Dialog** | Full-body kecil melayang di semak/selokan dengan bayangan oval keras | **`framing: "medium"` (waist-up) & `"closeup"` (chest-up)** yang rapi di `9:16` & `16:9` dengan auto-hide bayangan lantai + aturan blocking di `audit-visuals.mjs` |
| **Proporsi Pintu & Hantu** | Kusen pintu terlalu tinggi & figur hantu kurang realistis | **Pintu skala manusia `740 px`** (gagang setinggi pinggang) + **desain ulang 3 rig hantu** (`entity-tall`, `dancer-spirit`, `window-figure`) |

---

## Ringkasan Lompatan v2.0.0 → v2.1.0: Anti-Slideshow Engine

Update **`v2.0.0`** menjawab langsung masukan komunitas soal visual yang terasa monoton/seperti slideshow di versi sebelumnya:

| Aspek Visual | v1.1.0 | v2.0.0 (Sekarang) |
| :--- | :--- | :--- |
| **Gaya & Warna** | 1 gaya lumut-amber, 4 palet (3 mirip hijau) | **6 Visual Style Packs** (*Kabut Nusantara*, *Noir Ink*, *Sepia Archive*, *VHS Found-Footage*, *Graphic Chiaroscuro*, *Dusk Folklore*) + **12 Mood Palettes** |
| **Katalog Shot & Angle** | 12 shot, mayoritas eye-level | **16-Shot Catalog** + **8 sudut kamera wajib** (*bird's-eye*, *low-angle*, *over-the-shoulder*, *through-gap*, *extreme-macro*, *Dutch tilt*, dll.) |
| **Pacing & Aset** | 6–10 gambar, `5–10s/cut` | **12–18 backdrop unik** via `scripts/generate-scenes.mjs` + dukungan **klip video `backdropVideo`** (`<OffthreadVideo>`), ritme **10–14 cut/Part (`3.0–5.5s`)** |
| **Kamera & Transisi** | `interpolate` linear, `transitionType` belum aktif, bleed `9:16` rawan bocor | **11 eased `camera.preset`** + zoom punch + bleed `9:16` matematis (`≥ 1.24×`) + **8 transisi aktif** (`cut`, `crossfade`, `lamp-flicker`, `mist-wipe`, `black-beat`, `whip-blur`, `flash-cut`, `glitch-cut`) |
| **VFX & Kedalaman 2.5D** | Kabut 2 oval SVG, hujan, debu, senter | **7-bank kabut blur**, `rainOnGlass`, **4 partikel** (`dust`, `embers`, `ash`, `fireflies`), `swingingLamp`, `godRays`, **film grain**, **scanlines VHS**, **glitch**, **heartbeat vignette**, **7 `ForegroundFrames`** parallax |
| **Engine Starter & QA** | 3 file (`types`, `Stage`, `Subtitle`), tanpa validator | **10 komponen lengkap** (termasuk `SilhouetteRigs` 10 tokoh/18 aksi, `EpisodeRenderer`, `ChromeOverlay`) + **validator otomatis `scripts/audit-visuals.mjs`** (skor 0–100) |

---

## Kenapa DODIT Film Skills Dibuat?

Membuat channel animasi cerita bersambung sendirian biasanya terhenti karena pekerjaan teknisnya terpecah di banyak aplikasi: tulis skrip, generate voiceover per karakter, potong jeda hening, cari SFX, bikin subtitle per kata, susun animasi 9:16 dan 16:9, buat 4 thumbnail, lalu jadwal upload ke lima sosmed setiap hari.

**DODIT Film Skills** menyatukan seluruh alur produksi tersebut dalam satu paket `SKILL.md` terbuka beserta script dan template siap pakai. Kamu cukup menulis tema cerita, lalu biarkan AI coding agent membangun episode lengkap mengikuti standar produksi yang sudah teruji.

---

## Apa yang Dihasilkan per 1 Episode?

| Output | Format & Spesifikasi | Kegunaan |
| :--- | :--- | :--- |
| **Part 1, Part 2, Part 3** | `3× MP4` (`1080×1920`, `24fps`, `60–75 detik`) | YouTube Shorts, TikTok, Instagram Reels, Threads, Facebook Reels |
| **Full Episode Vertikal** | `1× MP4` (`1080×1920`, `~3–4 menit`) | Cerita utuh vertikal dengan intro, kartu bab, dan outro |
| **Full Episode Widescreen** | `1× MP4` (`1920×1080`, `~3–4 menit`) | Video utama tab Videos YouTube |
| **4 Poster Thumbnail & Cover** | `1× 1280×720` + `3× 1080×1920` JPEG | Cover otomatis di Frame 0–2 tiap MP4 + auto-thumbnail YouTube |
| **Upload Kit & Auto-Schedule** | Markdown metadata + template Zapier & Buffer | Jadwal harian `08:00`, `13:00`, `17:00`, `20:00 WIB` ke 5 platform |

---

## Cara Kerja Pipeline

```mermaid
flowchart LR
    A["1. Ide Cerita\n& Naskah 3 Part"] --> B["2. Voiceover Multi-Karakter\n+ AI SFX 50% + Ambience"]
    B --> C["3. Render 4 Poster\nThumbnail & Cover Dulu"]
    C --> D["4. Remotion 2.5D Studio\n10-14 Cut + Audit Visual\n+ Auto Cover Frame 0-2"]
    D --> E["5. Visual QA & ffprobe\nRender 5 MP4 Full HD"]
    E --> F["6. Google Drive -> Zapier -> Buffer\nAuto-Post 5 Sosmed + YT Thumb"]
```

### Standar Produksi yang Sudah Dikunci di Dalam Skill

- **Bahasa Indonesia Percakapan Natural:** Dialog ditulis mengalir seperti percakapan harian agar intonasi TTS tidak kaku atau terdengar seperti robot.
- **Audio Mixing Mengutamakan Suara (`sfxGain = 0.5`):** Suara narator dan dialog dijaga di `1.0`, sementara ambient dan SFX dikunci di `50%` supaya cerita tetap jelas didengar.
- **Variasi Visual Tinggi & Anti-Slideshow (`10–14` Cut per Part):** Setiap adegan ditahan maksimal `3–5.5 detik` (batas keras `6.5 detik`), selalu berganti antara 16 jenis shot, 8 sudut kamera, 12 mood warna, 11 preset kamera *eased*, dan 8 transisi aktif — dicek otomatis lewat `scripts/audit-visuals.mjs`.
- **Subtitle Progresif di Tengah Layar:** Teks muncul perlahan mengikuti timestamp milidetik setiap dialog (maksimal `4–5` kata di `9:16`, `8` kata di `16:9`) sehingga bersih dan tidak menumpuk.
- **Cover Otomatis di Semua Platform:** Thumbnail dirender lebih dulu lalu ditanam pada Frame 0–2 setiap MP4 (`fadeIn={false}` di Scene 1), ditambah langkah API `upload_video_thumbnail` otomatis untuk YouTube.
- **Gerbang QA Sebelum Render Final:** Agent selalu merender preview still PNG dulu untuk diperiksa secara visual, lalu memverifikasi resolusi dan stream audio-video semua MP4 memakai `ffprobe`.

---

## Instalasi Cepat

### Opsi 1: 1 Command via Agent Skills CLI (Direkomendasikan)

```bash
npx skills add unkronnn/dodit-film-skills
```

### Opsi 2: Clone Manual ke Folder Skills Agent Kamu

```bash
git clone https://github.com/unkronnn/dodit-film-skills.git
```

Lalu salin folder `skills/dodit-film-skills` ke lokasi skill sesuai AI coding agent yang kamu pakai:

| AI Coding Agent | Lokasi Folder Skill |
| :--- | :--- |
| **Antigravity (Global)** | `~/.gemini/antigravity/skills/dodit-film-skills/` |
| **Antigravity (Per Project)** | `<project>/.agents/skills/dodit-film-skills/` |
| **Claude Code** | `~/.claude/skills/dodit-film-skills/` |
| **Cursor** | `<project>/.cursor/skills/dodit-film-skills/` |
| **Codex / OpenCode / Cross-Agent** | `~/.agents/skills/dodit-film-skills/` |

### Opsi 3: Tanpa Git (Download ZIP Siap Pakai)

Buka halaman [**Releases**](https://github.com/unkronnn/dodit-film-skills/releases), unduh `DODIT-Film-Skills-v2.1.0.zip`, ekstrak folder `dodit-film-skills/`, dan pindahkan ke direktori skill di tabel atas.

---

## Mulai Produksi dalam 1 Prompt

Setelah skill terpasang, buka project baru di AI coding agent kamu dan langsung kirim salah satu prompt berikut (lihat koleksi lengkap 6 skenario di [examples/starter-prompts.md](./examples/starter-prompts.md)):

### 1. Bangun Studio & Episode Pertama

```text
Gunakan skill dodit-film-skills.
Saya ingin membangun channel animasi cerita misteri lokal bernama "Lentera Malam" (@lenteramalamid) dengan tokoh utama Raka.
Tolong siapkan workspace Remotion studio dan buatkan Episode 1 bertema legenda lokal jembatan tua di daerah saya dalam format 3 Part vertikal + Full 9:16 + Full 16:9 + 4 thumbnail.
```

### 2. Generate Voiceover & SFX Otomatis (OpenRadio / ElevenLabs v4)

```text
Jalankan scripts/openradio-tts.mjs untuk Episode 1 menggunakan OPENRADIO_API_KEY dari environment variable saya, buatkan ambience stereo lewat scripts/soundscape-template.py, lalu sinkronkan timestamp subtitle dan render semua preview sebelum final render.
```

```bash
export OPENRADIO_API_KEY="kunci-api-kamu-sendiri"
node scripts/openradio-tts.mjs episodes/ep01-judul/openradio_manifest.json
```

### 3. Setup Auto-Post 5 Platform Harian

```text
Bantu saya siapkan template auto-upload 5 platform (YouTube, TikTok, IG Reels, Threads, Facebook Page) memakai Google Drive + Zapier + Buffer berdasarkan references/auto-publish-5-platform.md dan templates/zapier-workflow.template.ts dengan jadwal harian 08:00, 13:00, 17:00, dan 20:00 WIB.
```

---

## Struktur Repository

```text
dodit-film-skills/
├── assets/
│   ├── banner.jpg                             # Banner hero 16:9
│   └── social-preview.jpg                     # GitHub OpenGraph preview (1280x640)
├── examples/
│   └── starter-prompts.md                     # 6 contoh prompt siap salin
├── skills/
│   └── dodit-film-skills/                     # Folder utama Agent Skill (salin folder ini)
│       ├── SKILL.md                           # Instruksi 6 fase + standar produksi wajib
│       ├── LICENSE                            # Lisensi MIT
│       ├── references/
│       │   ├── script-and-audio-guide.md      # Formula naskah 3 Part + voiceover & SFX 50%
│       │   ├── visual-style-packs.md          # 6 Visual Style Packs + 12 Mood Palettes
│       │   ├── visual-and-subtitle-engine.md  # Engine Hybrid 2.5D, kamera, subtitle & Frame 0
│       │   ├── cinematic-shot-catalog.md      # Katalog 16 shot, 8 angle & blueprint 12 cut
│       │   └── auto-publish-5-platform.md     # Blueprint auto-schedule 5 platform & YouTube API
│       ├── scripts/
│       │   ├── openradio-tts.mjs              # Generator TTS multi-karakter, SFX & sync JSON
│       │   ├── soundscape-template.py         # Generator ambience stereo bebas hak cipta (stdlib)
│       │   ├── generate-scenes.mjs            # Generator 12-18 backdrop (Gemini / OpenAI / prompt export)
│       │   └── audit-visuals.mjs              # Validator anti-monoton & skor variasi visual (0-100)
│       └── templates/
│           ├── remotion-engine/               # 10 komponen starter Remotion v2.1 siap salin
│           │   ├── types.ts                   # Schema episode, shot, angle, framing, style pack & VFX
│           │   ├── palettes.ts                # 12 Mood Palettes + 6 Visual Style Packs
│           │   ├── cameraPresets.ts           # 11 eased camera motion presets + zoom punch
│           │   ├── ForegroundFrames.tsx       # 7 framing parallax skala manusia (doorframe, keyhole, dll.)
│           │   ├── CinematicVfx.tsx           # Optical POV LED flashlight, mist 7-bank, rain-on-glass, grain, VHS
│           │   ├── SilhouetteRigs.tsx         # 10 tokoh siluet biomekanis + 20 aksi (walk-away/climb-away) + optical torch
│           │   ├── HybridCinemaStage.tsx      # Stage 2.5D image/video + 8 transisi aktif + optical defs
│           │   ├── ChromeOverlay.tsx          # Title bar, VHS HUD, chyron, hook, intro/chapter/outro
│           │   ├── SubtitleOverlay.tsx        # Subtitle progresif terpusat per kata
│           │   └── EpisodeRenderer.tsx        # PartRenderer + FullEpisodeRenderer + Frame-0 cover
│           ├── manifest.example.json          # Contoh manifest audio/TTS episode
│           ├── scenes-manifest.example.json   # Contoh manifest 14 backdrop variasi 8 sudut kamera
│           ├── upload-kit.template.md         # Template metadata & jadwal 4 slot harian
│           └── zapier-workflow.template.ts    # Template workflow Zapier bersih (placeholder YOUR_*)
├── LICENSE                                    # MIT License
└── README.md
```

---

## Kebutuhan Sistem

- **OS:** macOS, Windows, atau Linux
- **Runtime:** Node.js `18+` dan Python `3.9+`
- **AI Agent:** Antigravity, Claude Code, Cursor, Codex, Windsurf, atau OpenCode
- **Audio Voiceover (pilih salah satu):**
  - API key [OpenRadio](https://openradio.io) / ElevenLabs v4 (disimpan di environment variable `OPENRADIO_API_KEY`, tidak pernah ditulis di source code), **atau**
  - File MP3 rekaman suara milikmu sendiri
- **Visual Backdrop Generator (pilih salah satu):**
  - `GEMINI_API_KEY` (Gemini Nano Banana 2.1) atau `OPENAI_API_KEY` (`gpt-image-1`) lewat `scripts/generate-scenes.mjs`, **atau**
  - Tool image generator bawaan AI agent menggunakan `node scripts/generate-scenes.mjs <manifest> --export-prompts`
- **Auto-Upload 5 Platform (opsional):** Google Drive, Zapier, dan Buffer (paket gratis Buffer mendukung 3 channel sekaligus)

---

## FAQ

**Apakah skill ini benar-benar gratis dan bebas dipakai untuk channel monetisasi?**
Ya. Seluruh file di repository ini dirilis gratis dengan lisensi **MIT**. Kamu bebas memakainya untuk membangun channel YouTube, TikTok, Instagram, Threads, maupun Facebook Page milikmu sendiri atau proyek klien.

**Apakah hanya bisa untuk konten horor?**
Tidak. Tersedia **6 Visual Style Packs** bawaan (`kabut-nusantara`, `noir-ink-rain`, `sepia-archive`, `vhs-found-footage`, `graphic-chiaroscuro`, `dusk-folklore`) dan **12 Mood Palettes**, sehingga kamu bisa membuat konten sejarah lokal, cerita rakyat, fiksi detektif noir, found-footage, maupun drama pendek — bahkan mencampur style berbeda untuk adegan flashback.

**Kenapa di template Facebook memakai Facebook Page, bukan profil personal / FB Pro?**
Meta membatasi API publikasi otomatis pihak ketiga untuk profil personal (termasuk yang mengaktifkan Mode Profesional). Facebook Page (Halaman Kreator) mendukung auto-publish via API sekaligus mendukung monetisasi konten Meta.

**Apakah ada data pribadi atau API key di dalam repository ini?**
Tidak ada. Semua template menggunakan placeholder (`YOUR_*`) dan script membaca kunci dari environment variable (`OPENRADIO_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`).

---

## Dukungan & Kontribusi

Kalau skill ini membantu workflow kontenmu:

- Beri **Star** di repository ini supaya makin banyak kreator Indonesia dan pengguna Agent Skills yang menemukannya.
- Buat **Issue** atau **Pull Request** jika kamu ingin menambahkan preset visual baru, template suara tambahan, atau integrasi platform lain.

<div align="center">

Dibuat dan dibagikan gratis oleh **Syukron Maulana** ([@unkronnn](https://github.com/unkronnn)) · **DODIT IDN**

</div>
