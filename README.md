<div align="center">

<img src="./assets/banner.jpg" alt="DODIT Film Skills: Autonomous 2D Silhouette Film Studio Agent Skill" width="100%" />

<br />

# DODIT Film Skills

**Autonomous 2D Silhouette Storytelling & Film Studio Pipeline for AI Coding Agents**

Ubah satu ide cerita daerah, horor lokal, misteri, atau fiksi bersambung menjadi **3 video pendek vertikal (9:16)**, **1 film penuh vertikal (9:16)**, **1 film penuh widescreen (16:9)**, **4 poster cover otomatis**, dan **jadwal upload otomatis ke 5 platform sosmed** langsung dari AI coding agent kamu.

[![License: MIT](https://img.shields.io/badge/License-MIT-F5B742?style=for-the-badge)](./LICENSE)
[![Release](https://img.shields.io/badge/Release-v1.1.0-D9822B?style=for-the-badge)](https://github.com/unkronnn/dodit-film-skills/releases)
[![Agent Skills](https://img.shields.io/badge/Standard-Agent%20Skills-1F4E3D?style=for-the-badge)](./skills/dodit-film-skills/SKILL.md)
[![Works With](https://img.shields.io/badge/Works%20With-Antigravity%20%7C%20Claude%20Code%20%7C%20Cursor%20%7C%20Codex-111815?style=for-the-badge)](#instalasi-cepat)
[![Author](https://img.shields.io/badge/By-%40unkronnn%20%7C%20DODIT%20IDN-0E231D?style=for-the-badge)](https://github.com/unkronnn)

[Instalasi Cepat](#instalasi-cepat) · [Cara Kerja Pipeline](#cara-kerja-pipeline) · [Contoh Prompt](./examples/starter-prompts.md) · [Struktur Skill](#struktur-repository) · [FAQ](#faq)

</div>

---

> **English Summary:** `dodit-film-skills` is a free, open-source Agent Skill (MIT) built by [Syukron Maulana (`@unkronnn`)](https://github.com/unkronnn) for the [`@doditidn`](https://github.com/unkronnn) serialized 2D storytelling pipeline. Install it in Antigravity, Claude Code, Cursor, Codex, or OpenCode to automate scriptwriting, multi-character voiceover & AI SFX synthesis (OpenRadio / ElevenLabs v4), multi-angle 2D silhouette Remotion rendering with progressive centered subtitles and Frame-0 embedded covers, thumbnail generation, and 5-platform daily auto-publishing (YouTube, TikTok, Instagram Reels, Threads, and Facebook Page).

---

## Baru di v1.1.0: Hybrid Cinema Engine & Katalog 12 Shot Sinematik

Update `v1.1.0` mengatasi kebosanan visual vector polos agar setiap episode terasa seperti film animasi pendek sungguhan:

- **Mode Visual Hybrid (`HybridCinemaStage.tsx`):** Gabungkan background ilustrasi 2D bergaya painterly gelap (detail kamar tidur, lorong kos, kamar mandi, jendela hujan, hingga close-up benda) dengan siluet tokoh bergerak, gerakan kamera Ken Burns 2.5D, kemiringan *Dutch Angle*, dan color-grading terpadu.
- **Katalog 12 Shot Sinematik (`cinematic-shot-catalog.md`):** Resep lengkap pergantian 7–9 sudut kamera per Part (`5–9 detik/cut`) mulai dari *Wide Exterior*, *Doorway Peek*, *Interior Bedroom*, *Under-Door Shadow*, *Window/Mirror Reflection*, *Macro Prop Cutaway*, *POV Flashlight Sweep*, sampai *Dutch-Angle Climax Reveal*.
- **Efek Atmosfer & Transisi Dinamis Bawaan:** Hujan miring, kabut parallax, kilatan petir deterministik (`lightningIntensity`), sorot senter menyapu (`flashlightSweep`), kedipan lampu (`lampFlicker`), dan 5 gaya transisi (`cut`, `crossfade`, `lamp-flicker`, `mist-wipe`, `black-beat`).
- **Starter Engine Remotion Siap Pakai (`templates/remotion-engine/`):** Langsung menyertakan `types.ts`, `HybridCinemaStage.tsx`, dan `SubtitleOverlay.tsx` yang bersih dan siap disalin ke workspace baru.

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
    C --> D["4. Remotion 2D Studio\n7-9 Angle + Subtitle Bertahap\n+ Auto Cover Frame 0-2"]
    D --> E["5. Visual QA & ffprobe\nRender 5 MP4 Full HD"]
    E --> F["6. Google Drive -> Zapier -> Buffer\nAuto-Post 5 Sosmed + YT Thumb"]
```

### Standar Produksi yang Sudah Dikunci di Dalam Skill

- **Bahasa Indonesia Percakapan Natural:** Dialog ditulis mengalir seperti percakapan harian agar intonasi TTS tidak kaku atau terdengar seperti robot.
- **Audio Mixing Mengutamakan Suara (`sfxGain = 0.5`):** Suara narator dan dialog dijaga di `1.0`, sementara ambient dan SFX dikunci di `50%` supaya cerita tetap jelas didengar.
- **Variasi Visual Tinggi (`7–9` Angle per Part):** Adegan tidak diam di satu frame lebih dari `8–10 detik`, selalu berpindah antara eksterior, pintu, koridor, interior kamar, close-up objek, dan klimaks.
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

Buka halaman [**Releases**](https://github.com/unkronnn/dodit-film-skills/releases), unduh `DODIT-Film-Skills-v1.1.0.zip`, ekstrak folder `dodit-film-skills/`, dan pindahkan ke direktori skill di tabel atas.

---

## Mulai Produksi dalam 1 Prompt

Setelah skill terpasang, buka project baru di AI coding agent kamu dan langsung kirim salah satu prompt berikut (lihat koleksi lengkap 5 skenario di [examples/starter-prompts.md](./examples/starter-prompts.md)):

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
│   └── starter-prompts.md                     # 5 contoh prompt siap salin
├── skills/
│   └── dodit-film-skills/                     # Folder utama Agent Skill (salin folder ini)
│       ├── SKILL.md                           # Instruksi 6 fase + standar produksi wajib
│       ├── LICENSE                            # Lisensi MIT
│       ├── references/
│       │   ├── script-and-audio-guide.md      # Formula naskah 3 Part + voiceover & SFX 50%
│       │   ├── visual-and-subtitle-engine.md  # Engine Hybrid 2D, kamera, subtitle & Frame 0
│       │   ├── cinematic-shot-catalog.md      # Katalog 12 shot sinematik & prompt painterly
│       │   └── auto-publish-5-platform.md     # Blueprint auto-schedule 5 platform & YouTube API
│       ├── scripts/
│       │   ├── openradio-tts.mjs              # Generator TTS multi-karakter, SFX & sync JSON
│       │   └── soundscape-template.py         # Generator ambience stereo bebas hak cipta (stdlib)
│       └── templates/
│           ├── remotion-engine/
│           │   ├── types.ts                   # Schema episode & kamera v1.1 (Hybrid + VFX)
│           │   ├── HybridCinemaStage.tsx      # Stage 2.5D Painterly + SVG + Rain/Fog/Flashlight
│           │   └── SubtitleOverlay.tsx        # Subtitle progresif terpusat per kata
│           ├── manifest.example.json          # Contoh manifest episode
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
- **Auto-Upload 5 Platform (opsional):** Google Drive, Zapier, dan Buffer (paket gratis Buffer mendukung 3 channel sekaligus)

---

## FAQ

**Apakah skill ini benar-benar gratis dan bebas dipakai untuk channel monetisasi?**
Ya. Seluruh file di repository ini dirilis gratis dengan lisensi **MIT**. Kamu bebas memakainya untuk membangun channel YouTube, TikTok, Instagram, Threads, maupun Facebook Page milikmu sendiri atau proyek klien.

**Apakah hanya bisa untuk konten horor?**
Tidak. Preset visual bawaannya bergaya siluet gelap ala cerita misteri dan folklore Indonesia, tetapi kamu bisa mengubah tema ke sejarah lokal, cerita rakyat, fiksi detektif, atau drama pendek cukup dari prompt pertama.

**Kenapa di template Facebook memakai Facebook Page, bukan profil personal / FB Pro?**
Meta membatasi API publikasi otomatis pihak ketiga untuk profil personal (termasuk yang mengaktifkan Mode Profesional). Facebook Page (Halaman Kreator) mendukung auto-publish via API sekaligus mendukung monetisasi konten Meta.

**Apakah ada data pribadi atau API key di dalam repository ini?**
Tidak ada. Semua template menggunakan placeholder (`YOUR_*`) dan script membaca kunci dari environment variable `OPENRADIO_API_KEY`.

---

## Dukungan & Kontribusi

Kalau skill ini membantu workflow kontenmu:

- Beri **Star** di repository ini supaya makin banyak kreator Indonesia dan pengguna Agent Skills yang menemukannya.
- Buat **Issue** atau **Pull Request** jika kamu ingin menambahkan preset visual baru, template suara tambahan, atau integrasi platform lain.

<div align="center">

Dibuat dan dibagikan gratis oleh **Syukron Maulana** ([@unkronnn](https://github.com/unkronnn)) · **DODIT IDN**

</div>
