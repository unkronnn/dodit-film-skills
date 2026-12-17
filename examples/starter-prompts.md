# Contoh Prompt Siap Pakai (DODIT Film Skills)

Salin salah satu prompt di bawah ini ke AI coding agent kamu setelah folder `skills/dodit-film-skills` terpasang. Ganti nama channel, handle, tokoh, dan tema cerita sesuai kebutuhanmu.

---

## 1. Memulai Channel Baru dari Nol (Horor Folklore Daerah)

```text
Gunakan skill dodit-film-skills.
Buatkan project studio animasi 2D baru untuk channel "Arsip Malam Nusantara" (@arsipmalamid) dengan tokoh utama Dimas.
Buat Episode 1 bertema legenda lokal sebuah pos pendakian berkabut di Jawa Tengah.
Ikuti semua standar produksi v2.0: Bahasa Indonesia percakapan natural, SFX 50%, 10 sampai 14 cut per Part (3-5.5 detik) memakai 12-16 backdrop variasi sudut kamera, subtitle muncul bertahap di tengah layar, lolos audit-visuals.mjs, serta render 4 thumbnail dulu untuk ditanam di Frame 0 sampai 2 setiap MP4.
```

---

## 2. Produksi Episode Baru Menggunakan OpenRadio API

```text
Gunakan skill dodit-film-skills.
Buat Episode 2 bertema misteri kamar kos paling ujung dekat kampus dengan tokoh utama Dimas dan penjaga kos Pak Hendra.
1. Tulis SCRIPT.md dan openradio_manifest.json.
2. Generate voiceover multi-karakter, AI SFX, dan file sync JSON memakai scripts/openradio-tts.mjs dengan OPENRADIO_API_KEY dari environment variable saya.
3. Buat ambience stereo bebas hak cipta lewat scripts/soundscape-template.py.
4. Render 4 poster thumbnail dulu, tunjukkan preview still adegan utama untuk saya cek, lalu render kelima MP4 Full HD.
```

---

## 3. Memakai Rekaman Suara Sendiri (Tanpa API Berbayar)

```text
Gunakan skill dodit-film-skills.
Saya sudah menaruh file rekaman suara part1.mp3, part2.mp3, dan part3.mp3 di folder episodes/ep01-cerita/audio/.
Ukur durasi dan jeda bicara dengan ffprobe/silencedetect, buatkan soundscape stereo pendukung, susun animasi 2D Remotion multi-angle dengan subtitle bertahap, lalu render 3 Part 9:16, Full 9:16, Full 16:9, dan 4 cover thumbnail.
```

---

## 4. Ubah Genre ke Sejarah Lokal atau Misteri Detektif

```text
Gunakan skill dodit-film-skills, tetapi ubah tema dari horor mistis menjadi cerita sejarah lokal Indonesia tentang stasiun kereta tua tahun 1940-an.
Gunakan palet warna sepia gelap dan cahaya lampu peron hangat, tetap dengan 3 Part vertikal + Full 9:16 + Full 16:9 + 4 poster thumbnail.
```

---

## 5. Setup Auto-Upload Harian ke 5 Platform

```text
Gunakan skill dodit-film-skills bagian Phase 6 (references/auto-publish-5-platform.md dan templates/zapier-workflow.template.ts).
Bantu saya menyiapkan template workflow Zapier + Buffer + Google Drive untuk menjadwalkan 1 episode per hari (Part 1 jam 08:07, Part 2 jam 13:11, Part 3 jam 17:13, dan Full jam 20:17 WIB) ke YouTube Shorts & Videos (termasuk auto-thumbnail), TikTok, Instagram Reels, Threads, dan Facebook Page.
```

---

## 6. Maksimalkan Variasi Visual v2.0 (Style Pack + Cross-Style Flashback + Klip Video)

```text
Gunakan skill dodit-film-skills v2.0.
Buat Episode 1 channel misteri urban "Arsip Peron" (@arsipperon) menggunakan Style Pack `noir-ink-rain` untuk adegan masa kini, lalu override ke `sepia-archive` saat adegan flashback tahun 1982 dan `vhs-found-footage` saat rekaman CCTV.
1. Susun scenes-manifest.json berisi 16 backdrop unik dengan minimal 6 cameraAngle berbeda (termasuk birds-eye, low-angle, through-gap, extreme-macro, dan dutch-tilt) lalu jalankan scripts/generate-scenes.mjs.
2. Susun 12 cut per Part (3-5.5 detik per cut) dengan minimal 4 mood palette per Part, foreground frames (door-crack, window-bars, foliage), dan variasi 8 transisi aktif.
3. Jalankan scripts/audit-visuals.mjs sampai skor >= 90/100 dan npx tsc --noEmit 0 error sebelum render final.
```
