# 5-Platform Automated Daily Publishing Blueprint

Publish every completed episode across **YouTube (Shorts + Long-form), TikTok, Instagram Reels, Threads, and Facebook Page** automatically by dropping dated MP4s + thumbnail JPEGs into a single Google Drive folder.

---

## 1. Architecture Overview (Free / Low-Cost Stack)

| Platform | Automation Path | Aspect & Role | Thumbnail / Cover |
| :--- | :--- | :--- | :--- |
| **YouTube Shorts** | Google Drive → Zapier Durable Wait → YouTube API | `9:16` Part 1, 2, 3 (`< 180s` + `#shorts`) | Embedded Frame 0–2 + optional YT API thumbnail |
| **YouTube Utama** | Google Drive → Zapier Durable Wait → YouTube API | `16:9` Full Movie (`_nofb`) | **Automatic** via YouTube `upload_video_thumbnail` (`epXX_thumb_16x9.jpg`) |
| **TikTok** | Google Drive → Zapier → Buffer Free (`direct`) | `9:16` Part 1–3 + Full (`_noyt`) | **Automatic** via Embedded Frame 0–2 Poster |
| **Instagram Reels** | Google Drive → Zapier → Buffer Free (`reels`) | `9:16` Part 1–3 + Full (`_noyt`) | **Automatic** via Embedded Frame 0–2 Poster |
| **Threads** | Google Drive → Zapier → Buffer Free (`video`) | `9:16` Part 1–3 + Full (`_noyt`) | **Automatic** via Embedded Frame 0–2 Poster |
| **Facebook Page** | Google Drive → Zapier Durable Wait → FB Pages API | `9:16` Part 1–3 + Full (`_noyt`) | **Automatic** via Embedded Frame 0–2 Poster |

---

## 2. Daily Cadence & Filename Routing Convention (WIB / UTC+7)

Use one episode per calendar day (`_YYYYMMDD` suffix in the filename):

| Filename Pattern | Scheduled Time (WIB) | Destinations |
| :--- | :---: | :--- |
| `epXX_part1_9x16_YYYYMMDD.mp4` | `08:00 WIB` | YT Shorts, TikTok, IG Reels, Threads, FB Page |
| `epXX_part2_9x16_YYYYMMDD.mp4` | `13:00 WIB` | YT Shorts, TikTok, IG Reels, Threads, FB Page |
| `epXX_part3_9x16_YYYYMMDD.mp4` | `17:00 WIB` | YT Shorts, TikTok, IG Reels, Threads, FB Page |
| `epXX_full_9x16_noyt_YYYYMMDD.mp4` | `20:00 WIB` | TikTok, IG Reels, Threads, FB Page |
| `epXX_full_16x9_nofb_YYYYMMDD.mp4` | `20:00 WIB` | YouTube Utama (`16:9` Full HD) + Auto Thumbnail |
| `epXX_thumb_16x9.jpg` | *(uploaded first)* | Auto-matched & attached to YouTube Full video |
| `epXX_cover_part1..3.jpg` | *(uploaded first)* | Optional auto-thumbnail match for Part 1–3 |

### Optional Routing Tags
- `_noyt` — skip YouTube (used on `full_9x16` so YouTube only gets `16x9` without duplicates)
- `_nofb` — skip Facebook Page (used on `full_16x9`)
- `_nobuf` — skip Buffer (TikTok / IG Reels / Threads)
- `_now` — publish immediately instead of waiting for slot
- `_private` / `_unlisted` — set YouTube privacy status

---

## 3. Platform Policy & Quota Notes (Must Know!)

1. **YouTube Title Limit (`<= 100` characters):** Always verify every YouTube title is strictly ≤ 100 chars before publishing to Zapier; titles > 100 chars are rejected by YouTube Data API.
2. **YouTube Shorts Limit (`<= 180` seconds):** Vertical `9:16` videos ≤ 3 minutes automatically enter the Shorts feed. Vertical videos > 3 minutes land in the regular Videos tab.
3. **YouTube Custom Thumbnails:** Requires the channel's phone number to be verified in YouTube Studio (`Settings → Channel → Feature eligibility → Intermediate features`). Wrap `upload_video_thumbnail` in `try/catch` so unverified channels still publish videos cleanly.
4. **Buffer Free Plan Cap (`10` scheduled posts per channel):** Each episode uses **4 Buffer slots** (`Part 1`, `Part 2`, `Part 3`, `Full 9:16`). You can queue up to 2.5 episodes ahead simultaneously; upload the next batch once earlier slots publish.
5. **Facebook Page vs. FB Pro (Personal Profile):**
   - Meta Graph API officially restricts third-party auto-posting (Zapier, Buffer, Make) to **Facebook Pages** and blocks personal profiles even when Professional Mode (FB Pro) is enabled.
   - **Facebook Pages (`Digital Creator`) support the exact same Meta Content Monetization program as FB Pro** (Ads on Reels, In-Stream Ads, Stars, Performance Bonus) while enabling 100% hands-free automation.
   - Keep the Instagram Professional account linked to its companion Facebook Page so Buffer Instagram Reels publishing remains authorized.
6. **Zapier Durable Determinism:** Always wrap `new Date().toISOString()` inside `ctx.step("compute-schedule-plan", ...)` — never call `new Date()` directly in top-level durable workflow scope. Always refresh the Google Drive hydrated file handle (`file_or_folder_by_id`) right after `ctx.wait(...)` wakes up so large uploads never hit expired download tokens.

---

## 4. Setup Checklist for Buyers

1. Copy [templates/zapier-workflow.template.ts](../templates/zapier-workflow.template.ts) into a new Zapier Durable Workflow (or ask your AI agent with Zapier MCP enabled to deploy it automatically).
2. Replace every `YOUR_*` constant (`YOUR_GDRIVE_FOLDER_ID`, `YOUR_BUFFER_ORG_ID`, `YOUR_BUFFER_TIKTOK_CHANNEL`, `YOUR_BUFFER_IG_CHANNEL`, `YOUR_BUFFER_THREADS_CHANNEL`, `YOUR_FB_PAGE_ID`) with your own account IDs.
3. Connect Google Drive, YouTube, Buffer, and Facebook Pages in Zapier, attach the **Google Drive → New File in Folder (Realtime)** trigger to your `AutoUpload` folder, run a dry-run test, and publish!
