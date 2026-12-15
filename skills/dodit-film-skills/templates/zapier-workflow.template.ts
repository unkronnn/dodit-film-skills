/**
 * DODIT Film Skills — 5-Platform Auto-Publish & Daily Scheduler Template
 * Platform: Zapier Durable Workflows (@zapier/zapier-durable)
 * Trigger: GoogleDriveCLIAPI@latest -> file_in_folder_v3 (New File in Folder Realtime)
 *
 * SETUP: Replace all YOUR_* constants below with your own account IDs & connection aliases.
 * Never commit real tokens or secrets into public repositories.
 */
import { defineDurable } from "@zapier/zapier-durable";
import { createZapierSdk } from "@zapier/zapier-sdk";
import { z } from "zod";

const sdk = createZapierSdk();

// === CONFIGURE YOUR OWN CONNECTION ALIASES & IDS ===
const GDRIVE_APP_KEY = "GoogleDriveCLIAPI";
const GDRIVE_CONN = "YOUR_GDRIVE_CONNECTION_ALIAS";
const GDRIVE_FOLDER_ID = "YOUR_GDRIVE_AUTOUPLOAD_FOLDER_ID";

const YOUTUBE_APP_KEY = "YouTubeV4CLIAPI";
const YOUTUBE_CONN = "YOUR_YOUTUBE_CONNECTION_ALIAS";

const BUFFER_APP_KEY = "BufferCLIAPI";
const BUFFER_CONN = "YOUR_BUFFER_CONNECTION_ALIAS";
const BUFFER_ORG_ID = "YOUR_BUFFER_ORG_ID";
const BUFFER_TIKTOK_CHANNEL = "YOUR_BUFFER_TIKTOK_CHANNEL_ID";
const BUFFER_IG_CHANNEL = "YOUR_BUFFER_IG_CHANNEL_ID";
const BUFFER_THREADS_CHANNEL = "YOUR_BUFFER_THREADS_CHANNEL_ID";

const FB_APP_KEY = "FacebookV2CLIAPI";
const FB_CONN = "YOUR_FB_CONNECTION_ALIAS";
const FB_PAGE_ID = "YOUR_FB_PAGE_ID";

const BRAND_NAME = "YOUR_CHANNEL_NAME";
const BRAND_HANDLE = "@yourhandle";
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000; // UTC+7 (WIB)
const MIN_FUTURE_LEAD_MS = 10 * 60 * 1000;

const InputSchema = z
  .object({
    id: z.string().nullable().optional(),
    title: z.string().nullable().optional(),
    originalFilename: z.string().nullable().optional(),
    fileExtension: z.string().nullable().optional(),
    mimeType: z.string().nullable().optional(),
    file: z.string().nullable().optional(),
    webContentLink: z.string().nullable().optional(),
    downloadUrl: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  })
  .loose();

interface ResolvedCopy {
  ytTitle: string;
  ytDescription: string;
  ytTags: string[];
  socialCaption: string;
  threadsCaption: string;
  fbTitle: string;
}

interface SchedulePlan {
  bufferMethod: "schedule" | "share_now" | "queue";
  scheduledAtIso: string | null;
  delaySeconds: number;
  slotLabel: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildWibSlotForDate(
  year: number,
  monthIndex: number,
  day: number,
  targetHour: number,
  targetMinute: number,
): { targetMs: number; isoWib: string } {
  const targetMs =
    Date.UTC(year, monthIndex, day, targetHour, targetMinute, 0) - WIB_OFFSET_MS;
  const wibTarget = new Date(targetMs + WIB_OFFSET_MS);
  const isoWib = `${wibTarget.getUTCFullYear()}-${pad2(wibTarget.getUTCMonth() + 1)}-${pad2(wibTarget.getUTCDate())}T${pad2(wibTarget.getUTCHours())}:${pad2(wibTarget.getUTCMinutes())}:00+07:00`;
  return { targetMs, isoWib };
}

function parseExplicitDateTag(lowerName: string) {
  const m = lowerName.match(/_(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?=[_.]|$)/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  return { year, monthIndex: month - 1, day, label: `${pad2(day)}/${pad2(month)}/${year}` };
}

function resolveThumbnailFilename(lowerName: string): string | null {
  const epMatch = lowerName.match(/ep\d{2}/);
  if (!epMatch) return null;
  const ep = epMatch[0];
  if (lowerName.includes("16x9") || lowerName.includes("full")) return `${ep}_thumb_16x9.jpg`;
  if (lowerName.includes("part1")) return `${ep}_cover_part1.jpg`;
  if (lowerName.includes("part2")) return `${ep}_cover_part2.jpg`;
  if (lowerName.includes("part3")) return `${ep}_cover_part3.jpg`;
  return null;
}

function buildNextWibSlot(nowMs: number, targetHour: number, targetMinute: number) {
  const wibNow = new Date(nowMs + WIB_OFFSET_MS);
  const year = wibNow.getUTCFullYear();
  const month = wibNow.getUTCMonth();
  const day = wibNow.getUTCDate();
  let targetMs = Date.UTC(year, month, day, targetHour, targetMinute, 0) - WIB_OFFSET_MS;
  if (targetMs <= nowMs + MIN_FUTURE_LEAD_MS) {
    targetMs = Date.UTC(year, month, day + 1, targetHour, targetMinute, 0) - WIB_OFFSET_MS;
  }
  const wibTarget = new Date(targetMs + WIB_OFFSET_MS);
  const isoWib = `${wibTarget.getUTCFullYear()}-${pad2(wibTarget.getUTCMonth() + 1)}-${pad2(wibTarget.getUTCDate())}T${pad2(wibTarget.getUTCHours())}:${pad2(wibTarget.getUTCMinutes())}:00+07:00`;
  return { targetMs, isoWib };
}

function computeSchedulePlan(lowerName: string, startedAtIso: string): SchedulePlan {
  const nowMs = Date.parse(startedAtIso);
  const wibHour = new Date(nowMs + WIB_OFFSET_MS).getUTCHours();

  if (lowerName.includes("_now")) {
    return { bufferMethod: "share_now", scheduledAtIso: null, delaySeconds: 0, slotLabel: "Immediate (_now)" };
  }
  if (lowerName.includes("_queue")) {
    return { bufferMethod: "queue", scheduledAtIso: null, delaySeconds: 0, slotLabel: "Buffer Queue (_queue)" };
  }

  const slotMap = lowerName.includes("part1")
    ? { hour: 8, label: "Part 1 (08:00 WIB)" }
    : lowerName.includes("part2")
      ? { hour: 13, label: "Part 2 (13:00 WIB)" }
      : lowerName.includes("part3")
        ? { hour: 17, label: "Part 3 (17:00 WIB)" }
        : lowerName.includes("full")
          ? { hour: 20, label: "Full Story (20:00 WIB)" }
          : null;

  const explicitDate = parseExplicitDateTag(lowerName);
  if (explicitDate) {
    const hour = slotMap?.hour ?? 8;
    const label = slotMap?.label ?? "Slot (08:00 WIB)";
    const slot = buildWibSlotForDate(explicitDate.year, explicitDate.monthIndex, explicitDate.day, hour, 0);
    if (slot.targetMs <= nowMs + MIN_FUTURE_LEAD_MS) {
      return { bufferMethod: "share_now", scheduledAtIso: null, delaySeconds: 0, slotLabel: `${label} · ${explicitDate.label} (Now)` };
    }
    return {
      bufferMethod: "schedule",
      scheduledAtIso: slot.isoWib,
      delaySeconds: Math.max(0, Math.round((slot.targetMs - nowMs) / 1000)),
      slotLabel: `${label} · ${explicitDate.label}`,
    };
  }

  if (lowerName.includes("part1") && wibHour >= 5 && wibHour < 11) {
    return { bufferMethod: "share_now", scheduledAtIso: null, delaySeconds: 0, slotLabel: "Part 1 Morning (Now)" };
  }
  if (slotMap) {
    const slot = buildNextWibSlot(nowMs, slotMap.hour, 0);
    return {
      bufferMethod: "schedule",
      scheduledAtIso: slot.isoWib,
      delaySeconds: Math.max(0, Math.round((slot.targetMs - nowMs) / 1000)),
      slotLabel: slotMap.label,
    };
  }

  return { bufferMethod: "queue", scheduledAtIso: null, delaySeconds: 0, slotLabel: "Default Queue" };
}

function buildMetadata(filename: string, driveDescription: string | null): ResolvedCopy {
  const customDesc = (driveDescription ?? "").trim();

  // Add per-episode custom presets here (e.g. if (lower.includes("ep01") && lower.includes("part1")) { ... })
  // Remember: keep every YouTube ytTitle strictly <= 100 characters!

  const cleanBase = filename
    .replace(/\.[^.]+$/, "")
    .replace(/_20\d{6}(?=[_.]|$)/g, "")
    .replace(/_(noyt|nofb|nobuf|now|queue|private|unlisted|public|9x16|16x9)/gi, "")
    .replace(/[_-]+/g, " ")
    .trim();
  const titleText = cleanBase || `Animasi Horor — ${BRAND_NAME}`;
  const defaultBody =
    customDesc ||
    `${titleText} — Animasi cerita horor orisinal oleh ${BRAND_HANDLE}.\n\n#CeritaHoror #AnimasiHoror #HororIndonesia`;

  return {
    ytTitle: `${titleText} | Animasi Horor`.slice(0, 100),
    ytDescription: defaultBody,
    ytTags: ["cerita horor", "animasi horor", "horor indonesia", BRAND_NAME.toLowerCase()],
    socialCaption: defaultBody,
    threadsCaption: defaultBody,
    fbTitle: titleText,
  };
}

export default defineDurable({
  name: "dodit-film-skills-auto-upload-5-platform",
  inputSchema: InputSchema,
  run: async (ctx, rawInput) => {
    const input = InputSchema.parse(rawInput);
    const filename = input.originalFilename ?? input.title ?? "";
    const mimeType = (input.mimeType ?? "").toLowerCase();
    const ext = (input.fileExtension ?? "").toLowerCase();
    const lowerName = filename.toLowerCase();

    const isVideo =
      mimeType.startsWith("video/") ||
      ["mp4", "mov", "m4v", "webm"].includes(ext) ||
      /\.(mp4|mov|m4v|webm)$/i.test(lowerName);
    if (!isVideo) {
      return { skipped: true, reason: "not-a-video-file", filename, mimeType };
    }

    const fileId = input.id ?? "";
    const isHorizontal = lowerName.includes("16x9");
    const skipYoutube = lowerName.includes("_noyt");
    const skipFacebook = lowerName.includes("_nofb");
    const skipBuffer = lowerName.includes("_nobuf");
    const youtubePrivacy = lowerName.includes("_private")
      ? "private"
      : lowerName.includes("_unlisted")
        ? "unlisted"
        : "public";

    const copy = buildMetadata(filename, input.description ?? null);
    const thumbFilename = resolveThumbnailFilename(lowerName);

    const schedule = await ctx.step("compute-schedule-plan", async () =>
      computeSchedulePlan(lowerName, new Date().toISOString()),
    );

    let sharedUrl: string | null = null;
    if (fileId) {
      try {
        const shareResult = await ctx.step("share-drive-video", async () =>
          sdk.runAction({
            appKey: GDRIVE_APP_KEY,
            actionType: "write",
            actionKey: "share_file",
            connection: GDRIVE_CONN,
            inputs: { file_id: fileId, permission: "public_link_view" },
          }),
        );
        const first = shareResult.data[0] as Record<string, unknown> | undefined;
        sharedUrl =
          typeof first?.webContentLink === "string"
            ? first.webContentLink
            : `https://drive.google.com/uc?export=download&id=${fileId}`;
      } catch {
        sharedUrl = null;
      }
    }

    const initialVideoSource =
      input.file ?? sharedUrl ?? input.webContentLink ?? input.downloadUrl ?? "";
    if (!initialVideoSource) {
      return { skipped: true, reason: "missing-video-source-url", filename, schedule, expectedThumbnail: thumbFilename };
    }

    const outcomes: Record<string, unknown> = { filename, schedule, expectedThumbnail: thumbFilename };

    if (!isHorizontal && !skipBuffer) {
      const baseBufferSchedule: Record<string, unknown> = {
        organizationId: BUFFER_ORG_ID,
        method: schedule.bufferMethod,
      };
      if (schedule.bufferMethod === "schedule" && schedule.scheduledAtIso) {
        baseBufferSchedule.scheduled_at = schedule.scheduledAtIso;
      }

      try {
        const tt = await ctx.step("schedule-buffer-tiktok", async () =>
          sdk.runAction({
            appKey: BUFFER_APP_KEY,
            actionType: "write",
            actionKey: "update",
            connection: BUFFER_CONN,
            inputs: {
              ...baseBufferSchedule,
              channelId: BUFFER_TIKTOK_CHANNEL,
              attachment: "video",
              video: initialVideoSource,
              text: copy.socialCaption,
              scheduling_type: "direct",
            },
          }),
        );
        outcomes.tiktok = { ok: true, data: tt.data[0] ?? null };
      } catch (err) {
        outcomes.tiktok = { ok: false, error: String(err) };
      }

      try {
        const ig = await ctx.step("schedule-buffer-instagram-reels", async () =>
          sdk.runAction({
            appKey: BUFFER_APP_KEY,
            actionType: "write",
            actionKey: "update",
            connection: BUFFER_CONN,
            inputs: {
              ...baseBufferSchedule,
              channelId: BUFFER_IG_CHANNEL,
              ig_post_type: "reels",
              ig_share_to_feed: "true",
              video: initialVideoSource,
              text: copy.socialCaption,
              scheduling_type: "direct",
            },
          }),
        );
        outcomes.instagram = { ok: true, data: ig.data[0] ?? null };
      } catch (err) {
        outcomes.instagram = { ok: false, error: String(err) };
      }

      try {
        const th = await ctx.step("schedule-buffer-threads", async () =>
          sdk.runAction({
            appKey: BUFFER_APP_KEY,
            actionType: "write",
            actionKey: "update",
            connection: BUFFER_CONN,
            inputs: {
              ...baseBufferSchedule,
              channelId: BUFFER_THREADS_CHANNEL,
              attachment: "video",
              video: initialVideoSource,
              text: copy.threadsCaption,
              threads_topic: "Cerita Horor",
            },
          }),
        );
        outcomes.threads = { ok: true, data: th.data[0] ?? null };
      } catch (err) {
        outcomes.threads = { ok: false, error: String(err) };
      }
    }

    let publishVideoSource = initialVideoSource;
    if ((!skipYoutube || !skipFacebook) && schedule.delaySeconds > 0) {
      await ctx.wait("wait-until-schedule-slot", schedule.delaySeconds);
      if (fileId) {
        try {
          const refreshed = await ctx.step("refresh-drive-video", async () =>
            sdk.runAction({
              appKey: GDRIVE_APP_KEY,
              actionType: "search",
              actionKey: "file_or_folder_by_id",
              connection: GDRIVE_CONN,
              inputs: { id: fileId },
            }),
          );
          const refreshedFirst = refreshed.data[0] as Record<string, unknown> | undefined;
          if (typeof refreshedFirst?.file === "string" && refreshedFirst.file) {
            publishVideoSource = refreshedFirst.file;
          }
        } catch {
          publishVideoSource = initialVideoSource;
        }
      }
    }

    if (!skipYoutube) {
      let uploadedYtVideoId = "";
      try {
        const yt = await ctx.step("upload-youtube-video", async () =>
          sdk.runAction({
            appKey: YOUTUBE_APP_KEY,
            actionType: "write",
            actionKey: "upload_video",
            connection: YOUTUBE_CONN,
            inputs: {
              title: copy.ytTitle,
              description: copy.ytDescription,
              video: publishVideoSource,
              tags: copy.ytTags,
              category_id: "1",
              privacy_status: youtubePrivacy,
              made_for_kids: "false",
              default_language: "id",
              default_audio_language: "id",
            },
          }),
        );
        const ytData = (yt.data[0] ?? null) as Record<string, unknown> | null;
        outcomes.youtube = { ok: true, data: ytData };
        uploadedYtVideoId = String(ytData?.id ?? ytData?.video_id ?? "");
      } catch (err) {
        outcomes.youtube = { ok: false, error: String(err) };
      }

      if (uploadedYtVideoId && thumbFilename) {
        try {
          const foundThumb = await ctx.step("find-youtube-thumbnail", async () =>
            sdk.runAction({
              appKey: GDRIVE_APP_KEY,
              actionType: "search",
              actionKey: "file_v2",
              connection: GDRIVE_CONN,
              inputs: { folder: GDRIVE_FOLDER_ID, title: thumbFilename, search_type: "exact" },
            }),
          );
          const thumbItem = foundThumb.data[0] as Record<string, unknown> | undefined;
          const thumbSource =
            (typeof thumbItem?.file === "string" && thumbItem.file) ||
            (typeof thumbItem?.webContentLink === "string" && thumbItem.webContentLink) ||
            "";
          if (thumbSource) {
            const thUp = await ctx.step("upload-youtube-thumbnail", async () =>
              sdk.runAction({
                appKey: YOUTUBE_APP_KEY,
                actionType: "write",
                actionKey: "upload_video_thumbnail",
                connection: YOUTUBE_CONN,
                inputs: { video_id: uploadedYtVideoId, thumbnail: thumbSource },
              }),
            );
            outcomes.youtubeThumbnail = { ok: true, data: thUp.data[0] ?? null };
          }
        } catch (err) {
          outcomes.youtubeThumbnail = { ok: false, error: String(err) };
        }
      }
    }

    if (!skipFacebook) {
      try {
        const fb = await ctx.step("upload-facebook-page-video", async () =>
          sdk.runAction({
            appKey: FB_APP_KEY,
            actionType: "write",
            actionKey: "page_video",
            connection: FB_CONN,
            inputs: {
              page: FB_PAGE_ID,
              source: publishVideoSource,
              title: copy.fbTitle,
              description: copy.socialCaption,
            },
          }),
        );
        outcomes.facebook = { ok: true, data: fb.data[0] ?? null };
      } catch (err) {
        outcomes.facebook = { ok: false, error: String(err) };
      }
    }

    return outcomes;
  },
});
