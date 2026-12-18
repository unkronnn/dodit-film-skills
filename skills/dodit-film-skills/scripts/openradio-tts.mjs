#!/usr/bin/env node
/**
 * DODIT Film Skills — OpenRadio API v1 Multi-Character Audio & SFX Generator
 *
 * Reads OPENRADIO_API_KEY strictly from environment variable (never hardcoded).
 * Generates line-by-line ElevenLabs v4 voiceovers, normalizes to -16 LUFS,
 * stitches Part 1-3 MP3s, generates optional AI SFX (sfx-v1), and emits
 * exact per-line millisecond timestamps (sync.json) for progressive subtitles.
 *
 * Usage:
 *   OPENRADIO_API_KEY="orv_..." node scripts/openradio-tts.mjs <manifest.json>
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const BASE_URL = process.env.OPENRADIO_BASE_URL || "https://openradio.io/api/v1";
const API_KEY = process.env.OPENRADIO_API_KEY;

if (!API_KEY) {
  console.error("Error: Set OPENRADIO_API_KEY environment variable before running.");
  process.exit(1);
}

const manifestPath = process.argv[2];
if (!manifestPath) {
  console.error("Usage: node scripts/openradio-tts.mjs <manifest.json>");
  process.exit(1);
}

function resolveBinary(name) {
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "node_modules/@remotion/compositor-darwin-arm64", name),
    path.join(cwd, "node_modules/@remotion/compositor-darwin-x64", name),
    path.join(cwd, "node_modules/@remotion/compositor-linux-x64-gnu", name),
    path.join(cwd, "node_modules/@remotion/compositor-win32-x64-msvc", `${name}.exe`),
    `/opt/homebrew/bin/${name}`,
    `/usr/local/bin/${name}`,
    name,
  ];
  for (const c of candidates) {
    if (c === name || fs.existsSync(c)) return c;
  }
  return name;
}

const FFMPEG_BIN = resolveBinary("ffmpeg");
const FFPROBE_BIN = resolveBinary("ffprobe");
const FFMPEG_ENV = {
  ...process.env,
  DYLD_LIBRARY_PATH: `${path.dirname(FFMPEG_BIN)}:${process.env.DYLD_LIBRARY_PATH || ""}`,
  LD_LIBRARY_PATH: `${path.dirname(FFMPEG_BIN)}:${process.env.LD_LIBRARY_PATH || ""}`,
};

const VOICE_PRESETS = {
  narator: "elevenlabs_DhviVjyyzzz1RNaMeBsF", // Restu - Warm Indonesian Narrator
  sesepuh: "elevenlabs_IMaRqUzeNVCT6ks9SI4Y", // Bambang - Raspy Mature Male
  protagonis: "elevenlabs_9xbpr4eAs6X2XRr5hfZ3", // Ucan - Warm Natural Young Male
  wanita: "elevenlabs_RbNgJzKAV7jpYJNtCBpj", // Citra - Expressive Indonesian Female
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiRequest(endpoint, { method = "GET", body } = {}) {
  const headers = {
    Authorization: `Bearer ${API_KEY}`,
    "User-Agent": "DODIT-Film-Skills/1.0",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${res.status} from ${endpoint}: ${text.slice(0, 300)}`);
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${endpoint}: ${JSON.stringify(json)}`);
  }
  return json;
}

function extractAudioUrl(payload) {
  const candidates = [
    payload?.audio_url,
    payload?.url,
    payload?.output_url,
    payload?.data?.audio_url,
    payload?.data?.url,
    payload?.result?.audio_url,
    payload?.output?.audio_url,
  ];
  return candidates.find((v) => typeof v === "string" && v.startsWith("http")) || null;
}

async function resolveAudioUrl(initialResponse) {
  let url = extractAudioUrl(initialResponse);
  if (url) return url;

  const taskId =
    initialResponse?.task_id ??
    initialResponse?.id ??
    initialResponse?.data?.task_id ??
    initialResponse?.data?.id;

  if (!taskId) {
    throw new Error(`No audio_url or task_id in response: ${JSON.stringify(initialResponse)}`);
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    await sleep(2000);
    const status = await apiRequest(`/tasks/${taskId}`);
    url = extractAudioUrl(status);
    if (url) return url;

    const state = String(status?.status || status?.data?.status || "").toLowerCase();
    if (["failed", "error", "cancelled"].includes(state)) {
      throw new Error(`Task ${taskId} failed: ${JSON.stringify(status)}`);
    }
  }
  throw new Error(`Timed out waiting for OpenRadio task ${taskId}`);
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: { "User-Agent": "DODIT-Film-Skills/1.0" },
  });
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
}

function probeDuration(filePath) {
  const out = execFileSync(
    FFPROBE_BIN,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8", env: FFMPEG_ENV },
  ).trim();
  return Number.parseFloat(out);
}

function trimSilenceEdges(inPath, outPath) {
  const tmpWav = `${outPath}.raw.wav`;
  execFileSync(
    FFMPEG_BIN,
    ["-y", "-i", inPath, "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", tmpWav],
    { stdio: "pipe", env: FFMPEG_ENV },
  );

  // Pure PCM edge silence trim (no external ffmpeg filter dependencies)
  const raw = fs.readFileSync(tmpWav);
  const dataOffset = raw.indexOf(Buffer.from("data")) + 8;
  const header = Buffer.from(raw.subarray(0, dataOffset));
  const pcm = raw.subarray(dataOffset);
  const frameBytes = 4;
  const totalFrames = Math.floor(pcm.length / frameBytes);
  const threshold = 165;

  let startFrame = 0;
  while (startFrame < totalFrames) {
    const off = startFrame * frameBytes;
    if (Math.abs(pcm.readInt16LE(off)) > threshold || Math.abs(pcm.readInt16LE(off + 2)) > threshold) {
      break;
    }
    startFrame++;
  }
  let endFrame = totalFrames - 1;
  while (endFrame > startFrame) {
    const off = endFrame * frameBytes;
    if (Math.abs(pcm.readInt16LE(off)) > threshold || Math.abs(pcm.readInt16LE(off + 2)) > threshold) {
      break;
    }
    endFrame--;
  }

  const pad = Math.round(44100 * 0.04);
  const s = Math.max(0, startFrame - pad);
  const e = Math.min(totalFrames, endFrame + pad);
  const sliced = pcm.subarray(s * frameBytes, e * frameBytes);

  header.writeUInt32LE(header.length - 8 + sliced.length, 4);
  header.writeUInt32LE(sliced.length, dataOffset - 4);
  fs.writeFileSync(outPath, Buffer.concat([header, sliced]));
  fs.unlinkSync(tmpWav);
}

function makeSilenceWav(durationSec, outPath) {
  execFileSync(
    FFMPEG_BIN,
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=44100:cl=stereo",
      "-t",
      durationSec.toFixed(3),
      "-c:a",
      "pcm_s16le",
      outPath,
    ],
    { stdio: "pipe", env: FFMPEG_ENV },
  );
}

function stitchSegmentsToMp3(wavSegments, destMp3) {
  const concatListPath = `${destMp3}.concat.txt`;
  const listContent = wavSegments
    .map((p) => `file '${path.resolve(p).replace(/'/g, "'\\''")}'`)
    .join("\n");
  fs.writeFileSync(concatListPath, listContent);

  execFileSync(
    FFMPEG_BIN,
    [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatListPath,
      "-af",
      "loudnorm=I=-16:TP=-1.5:LRA=11",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-b:a",
      "192k",
      destMp3,
    ],
    { stdio: "pipe", env: FFMPEG_ENV },
  );
  fs.unlinkSync(concatListPath);
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const episodeAudioDir = path.resolve(manifest.episodeAudioDir);
  const publicAudioDir = path.resolve(manifest.publicAudioDir);
  const publicSfxDir = path.resolve(manifest.publicSfxDir || path.join(publicAudioDir, "sfx"));
  const syncOutputPath = path.resolve(manifest.syncOutputPath);
  const workDir = path.join(episodeAudioDir, "_segments");

  fs.mkdirSync(episodeAudioDir, { recursive: true });
  fs.mkdirSync(publicAudioDir, { recursive: true });
  fs.mkdirSync(workDir, { recursive: true });

  const meBefore = await apiRequest("/me");
  console.log(`OpenRadio connected (${meBefore.plan}) | Credits before: ${meBefore.credits}`);

  const syncReport = {
    episode: manifest.episode,
    generatedAt: new Date().toISOString(),
    fps: manifest.fps || 24,
    parts: {},
  };

  for (const part of manifest.parts) {
    console.log(`\n--- Generating ${part.id} (${part.lines.length} lines) ---`);
    const wavFiles = [];
    const lineTimings = [];
    let cursorSec = 0;

    const leadSec = part.leadSilenceSec ?? 0.45;
    if (leadSec > 0) {
      const leadWav = path.join(workDir, `${part.id}_lead.wav`);
      makeSilenceWav(leadSec, leadWav);
      wavFiles.push(leadWav);
      cursorSec += leadSec;
    }

    for (let i = 0; i < part.lines.length; i++) {
      const line = part.lines[i];
      const voiceId = VOICE_PRESETS[line.voice] || line.voice;
      const modelId = line.model_id || manifest.model_id || "eleven_v4";
      const speed = line.speed ?? 1.0;

      const rawMp3 = path.join(workDir, `${part.id}_line${String(i + 1).padStart(2, "0")}_raw.mp3`);
      const cleanWav = path.join(workDir, `${part.id}_line${String(i + 1).padStart(2, "0")}.wav`);

      if (!fs.existsSync(rawMp3) || manifest.forceRegenerate) {
        console.log(`  [${i + 1}/${part.lines.length}] ${line.speaker || line.voice}: "${line.text.slice(0, 56)}..."`);
        const resp = await apiRequest("/tts", {
          method: "POST",
          body: { text: line.text, voice_id: voiceId, model_id: modelId, speed, async: false },
        });
        const audioUrl = await resolveAudioUrl(resp);
        await downloadFile(audioUrl, rawMp3);
      } else {
        console.log(`  [${i + 1}/${part.lines.length}] Using cached ${path.basename(rawMp3)}`);
      }

      trimSilenceEdges(rawMp3, cleanWav);
      const dur = probeDuration(cleanWav);
      lineTimings.push({
        index: i,
        speaker: line.speaker || line.voice,
        voice: line.voice,
        text: line.text,
        caption: line.caption || line.text,
        startSec: Number(cursorSec.toFixed(3)),
        endSec: Number((cursorSec + dur).toFixed(3)),
        durationSec: Number(dur.toFixed(3)),
      });

      wavFiles.push(cleanWav);
      cursorSec += dur;

      const pauseAfter = line.pauseAfterSec ?? (i === part.lines.length - 1 ? 0.85 : 0.42);
      if (pauseAfter > 0) {
        const gapWav = path.join(workDir, `${part.id}_gap${String(i + 1).padStart(2, "0")}.wav`);
        makeSilenceWav(pauseAfter, gapWav);
        wavFiles.push(gapWav);
        cursorSec += pauseAfter;
      }
    }

    const outEpisodeMp3 = path.join(episodeAudioDir, `${part.id}.mp3`);
    const outPublicMp3 = path.join(publicAudioDir, `${part.id}.mp3`);
    stitchSegmentsToMp3(wavFiles, outEpisodeMp3);
    fs.copyFileSync(outEpisodeMp3, outPublicMp3);

    const actualDuration = probeDuration(outEpisodeMp3);
    const renderDuration = Number((Math.ceil(actualDuration * 2) / 2 + 1.0).toFixed(2));
    syncReport.parts[part.id] = {
      audioDurationSec: Number(actualDuration.toFixed(3)),
      renderDurationSec: renderDuration,
      durationInFrames: Math.round(renderDuration * (manifest.fps || 24)),
      lines: lineTimings,
    };
    console.log(`  Saved ${part.id}.mp3 (${actualDuration.toFixed(2)}s -> render ${renderDuration}s)`);
  }

  if (Array.isArray(manifest.sfx) && manifest.sfx.length > 0) {
    fs.mkdirSync(publicSfxDir, { recursive: true });
    console.log(`\n--- Generating ${manifest.sfx.length} OpenRadio Sound Effects ---`);
    for (const sfx of manifest.sfx) {
      const destMp3 = path.join(publicSfxDir, sfx.filename);
      if (!fs.existsSync(destMp3) || manifest.forceRegenerate) {
        console.log(`  SFX ${sfx.filename}: "${sfx.prompt}" (${sfx.duration_seconds || 5}s)`);
        const resp = await apiRequest("/sound-effects", {
          method: "POST",
          body: {
            text: sfx.prompt,
            duration_seconds: sfx.duration_seconds || 5,
            loop: Boolean(sfx.loop),
          },
        });
        const audioUrl = await resolveAudioUrl(resp);
        await downloadFile(audioUrl, destMp3);
      } else {
        console.log(`  Using cached SFX ${sfx.filename}`);
      }
    }
  }

  fs.mkdirSync(path.dirname(syncOutputPath), { recursive: true });
  fs.writeFileSync(syncOutputPath, JSON.stringify(syncReport, null, 2));
  console.log(`\nWrote exact timing manifest: ${syncOutputPath}`);

  const meAfter = await apiRequest("/me");
  console.log(`Credits remaining: ${meAfter.credits} (used ${meBefore.credits - meAfter.credits})`);
}

main().catch((err) => {
  console.error("OpenRadio generation failed:", err);
  process.exit(1);
});
