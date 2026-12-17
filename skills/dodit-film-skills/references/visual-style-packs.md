# Visual Style Packs & 12 Mood Palettes (v2.0)

Never lock every story into the same dark moss-green look. Pick **1 Style Pack** per channel (or override `stylePack` on a single flashback/found-footage scene), and shift across **at least 3–5 Mood Palettes** inside every 60-second Part.

Both `STYLE_PACKS` and `MOOD_PALETTES` are built into `templates/remotion-engine/palettes.ts` and mirrored inside `scripts/generate-scenes.mjs`.

---

## 1. The 6 Visual Style Packs

| `stylePack` ID | Best Genres | Optical Grade & HUD |
| :--- | :--- | :--- |
| **`kabut-nusantara`** | Folk horror, mountain/village legends, boarding-house mysteries | Matte chiaroscuro brushwork, subtle film grain (`0.08`), warm amber accent (`#e6b467`). |
| **`noir-ink-rain`** | Detective mysteries, urban crime, rain-soaked thrillers | High-contrast monochrome dry-brush ink (`grayscale 0.88`, `contrast 1.28`), crisp grain (`0.14`), crimson accent (`#e5484d`). |
| **`sepia-archive`** | 1940s–1980s historical stories, flashbacks, archival documentaries | Aged parchment sepia (`sepia 0.68`), dusty grain (`0.16`), warm tobacco accent (`#d9b98c`). |
| **`vhs-found-footage`** | Late-90s camcorder tapes, haunted wards, urban exploration | Desaturated cool-green analog optics, heavy grain (`0.18`), **CRT scanlines + blinking `REC HH:MM:SS` HUD**. |
| **`graphic-chiaroscuro`** | High-energy supernatural action, anime-adjacent dark thrillers | Bold split indigo/orange graphic-novel lighting (`contrast 1.24`, `saturate 1.12`), punchy burnt-orange accent (`#ff8c42`). |
| **`dusk-folklore`** | Fantasy folklore, emotional twilight drama, Nusantara mythology | Lush hand-painted gouache twilight, softer vignette (`0.78`), golden-peach lantern accent (`#f2b880`). |

> **Director Tip (Cross-Style Flashbacks):** You can keep an episode in `kabut-nusantara`, switch a 1982 flashback cut to `stylePack: "sepia-archive"`, and switch a phone-camera playback shot to `stylePack: "vhs-found-footage"`. Audiences immediately feel the shift in timeline and medium.

---

## 2. The 12 Mood Palettes (`scene.mood`)

Avoid keeping the same `mood` for more than **2 consecutive scenes**. Pair color shifts with emotional beats (warm safety → cold warning → sterile unease → crimson danger → pale dawn reveal):

| `mood` ID | Dominant Color & Lighting | Ideal Story Beat |
| :--- | :--- | :--- |
| **`moonlit-mist`** | Cool moss-teal (`#2b453c`) + pale moon mist | Forest trail, village edge, misty hillside arrival |
| **`corridor-dread`** | Desaturated slate-blue (`#233036`) | Long hallway, narrow staircase, locked interior |
| **`ember-terror`** | Burnt orange & deep rust (`#d4733a`) | Climax reveal, fire/lantern flare, sudden panic |
| **`cold-dawn`** | Pale silver-blue fog (`#657c87`) | Morning twist, empty abandoned site after nightmare |
| **`sulfur-toxic`** | Eerie chartreuse-olive (`#4c521c`) | Volcanic crater, swamp, cursed mist, rotting water |
| **`storm-indigo`** | Deep midnight-indigo (`#1e2e5c`) | Heavy thunderstorm, lightning night, highway/station |
| **`hospital-fluorescent`** | Sterile pale cyan-green (`#335e56`) | Clinic ward, tiled bathroom, empty train carriage |
| **`sodium-alley`** | Warm amber streetlight (`#e09f46`) | Rain-slick urban alley, gas station, city bridge |
| **`blood-crimson`** | Dark crimson emergency light (`#521218`) | Under-door menace, jumpscare beat, forbidden room |
| **`candle-gold`** | Intimate golden candlelight (`#e8be74`) | Caretaker warning, desk/diary macro, old wooden room |
| **`sepia-1940s`** | Muted tobacco-brown (`#5e4c36`) | Vintage artifact, old ticket/photo, historical flashback |
| **`ocean-abyss`** | Freezing petrol-teal (`#143845`) | Pier, midnight boat, stormy beach, dark river |

---

## 3. Recommended Color Arcs per Part

- **Part 1 (Arrival → Warning → First Chill):** `storm-indigo` → `sodium-alley` → `candle-gold` → `corridor-dread` → `sepia-1940s` (macro) → `moonlit-mist`
- **Part 2 (Isolation → Escalation → Cliffhanger):** `hospital-fluorescent` → `corridor-dread` → `storm-indigo` → `sulfur-toxic` → `blood-crimson` → `ember-terror`
- **Part 3 (Flight → Cold Dawn Twist):** `ember-terror` → `blood-crimson` → `storm-indigo` → `cold-dawn` → `sepia-1940s` (proof macro) → `cold-dawn`
