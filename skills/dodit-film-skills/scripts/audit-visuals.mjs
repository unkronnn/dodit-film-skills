#!/usr/bin/env node
/**
 * DODIT Film Skills v2.1 — Visual Variety, Camera Blocking & Anti-Monotony Auditor
 *
 * Deterministic pre-render gate (zero npm dependencies). Inspects an episode's
 * TypeScript spec (src/episodes/epXX.ts) or JSON spec and scores visual variety (0-100).
 *
 * Catches:
 *   - Slow slideshow cuts (> 6.5s error, > 5.5s warning)
 *   - Low cut density per Part (< 7 error, < 10 warning)
 *   - Back-to-back duplicate backdropImage, shotType, or 3x repeated cameraAngle/mood
 *   - Missing or heavily recycled AI/video backdrops
 *   - Monotonous camera presets / zoom directions & off-screen absolute pixel startX/endX bugs
 *   - Awkward sideways "walk" on receding approach-threshold paths (recommends walk-away/climb-away + endScale)
 *   - Low transition/VFX/foreground diversity
 *   - Missing asset files inside public/ (when --public=<dir> is supplied)
 *
 * Usage:
 *   node scripts/audit-visuals.mjs src/episodes/ep01.ts
 *   node scripts/audit-visuals.mjs src/episodes/ep01.ts --public=public --strict
 *   node scripts/audit-visuals.mjs episodes/ep01/scenes-manifest.json
 */
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  let target = "";
  let publicDir = "";
  let strict = false;
  let allowSvgOnly = false;
  for (const a of argv) {
    if (a.startsWith("--public=")) publicDir = a.split("=")[1].trim();
    else if (a === "--strict") strict = true;
    else if (a === "--allow-svg-only") allowSvgOnly = true;
    else if (!a.startsWith("--") && !target) target = a;
  }
  return { target, publicDir, strict, allowSvgOnly };
}

function extractBalanced(src, openIdx, openChar, closeChar) {
  let depth = 0;
  let inStr = null;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    const prev = i > 0 ? src[i - 1] : "";
    if (inStr) {
      if (ch === inStr && prev !== "\\") inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return { text: src.slice(openIdx + 1, i), endIdx: i };
    }
  }
  return null;
}

function readStr(block, key) {
  const m = block.match(new RegExp(`\\b${key}\\s*:\\s*(["'\`])((?:\\\\.|(?!\\1).)*)\\1`));
  return m ? m[2] : undefined;
}

function readNum(block, key) {
  const m = block.match(new RegExp(`\\b${key}\\s*:\\s*(-?\\d+(?:\\.\\d+)?)`));
  return m ? Number(m[1]) : undefined;
}

function readBool(block, key) {
  const m = block.match(new RegExp(`\\b${key}\\s*:\\s*(true|false)`));
  return m ? m[1] === "true" : undefined;
}

function splitTopLevelObjects(arrText) {
  const objs = [];
  let inStr = null;
  let depth = 0;
  let start = -1;
  for (let i = 0; i < arrText.length; i++) {
    const ch = arrText[i];
    const prev = i > 0 ? arrText[i - 1] : "";
    if (inStr) {
      if (ch === inStr && prev !== "\\") inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "/" && arrText[i + 1] === "/") {
      const nl = arrText.indexOf("\n", i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start >= 0) {
        objs.push(arrText.slice(start + 1, i));
        start = -1;
      }
    }
  }
  return objs;
}

function parseSceneBlock(block, fallbackId) {
  let camera = {};
  const camMatch = block.match(/\bcamera\s*:\s*\{/);
  if (camMatch) {
    const camOpen = block.indexOf("{", camMatch.index);
    const camInner = extractBalanced(block, camOpen, "{", "}");
    if (camInner) {
      camera = {
        preset: readStr(camInner.text, "preset"),
        startX: readNum(camInner.text, "startX"),
        endX: readNum(camInner.text, "endX"),
        startY: readNum(camInner.text, "startY"),
        endY: readNum(camInner.text, "endY"),
        startZoom: readNum(camInner.text, "startZoom"),
        endZoom: readNum(camInner.text, "endZoom"),
      };
    }
  }
  const actors = [];
  const actMatch = block.match(/\bactors\s*:\s*\[/);
  if (actMatch) {
    const actOpen = block.indexOf("[", actMatch.index);
    const actInner = extractBalanced(block, actOpen, "[", "]");
    if (actInner) {
      for (const aBlk of splitTopLevelObjects(actInner.text)) {
        actors.push({
          id: readStr(aBlk, "id") || "actor",
          type: readStr(aBlk, "type"),
          action: readStr(aBlk, "action"),
          framing: readStr(aBlk, "framing"),
          y: readNum(aBlk, "y"),
          endScale: readNum(aBlk, "endScale"),
        });
      }
    }
  }
  return {
    id: readStr(block, "id") || fallbackId,
    durationSec: readNum(block, "durationSec"),
    shotType: readStr(block, "shotType"),
    cameraAngle: readStr(block, "cameraAngle"),
    environment: readStr(block, "environment"),
    mood: readStr(block, "mood"),
    backdropImage: readStr(block, "backdropImage"),
    backdropVideo: readStr(block, "backdropVideo"),
    foreground: readStr(block, "foreground"),
    transitionType: readStr(block, "transitionType"),
    particles: readStr(block, "particles"),
    rainIntensity: readNum(block, "rainIntensity"),
    rainOnGlass: readBool(block, "rainOnGlass"),
    swingingLamp: readBool(block, "swingingLamp"),
    godRaysIntensity: readNum(block, "godRaysIntensity"),
    flashlightSweep: readBool(block, "flashlightSweep"),
    heartbeatIntensity: readNum(block, "heartbeatIntensity"),
    glitchAtSec: readNum(block, "glitchAtSec"),
    actors,
    camera,
  };
}

function loadPartsFromFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  if (filePath.endsWith(".json")) {
    const data = JSON.parse(raw);
    if (Array.isArray(data.parts)) {
      return { kind: "episode", parts: data.parts.map((p, i) => ({ label: `Part ${p.partNumber ?? i + 1}`, scenes: p.scenes || [], coverImageFile: p.coverImageFile })) };
    }
    if (Array.isArray(data.scenes)) {
      return {
        kind: "manifest",
        outDir: data.outDir,
        parts: [{
          label: "Scene Manifest",
          scenes: data.scenes.map((s, i) => ({
            id: s.id || `scene-${i + 1}`,
            shotType: s.shotType,
            cameraAngle: s.cameraAngle,
            mood: s.mood,
            backdropImage: s.filename,
            camera: {},
          })),
        }],
      };
    }
  }

  // Extract inline `scenes: [ ... ]` OR helper-wrapped `SceneSpec[] = normalizeSceneDurations([ ... ])` / `PART*_SCENES: SceneSpec[] = [ ... ]`
  const parts = [];
  const regex = /(?:\bscenes\s*:\s*\[|:\s*SceneSpec\[\]\s*=\s*(?:[A-Za-z0-9_]+\s*\(\s*)?\[)/g;
  let match;
  let idx = 0;
  while ((match = regex.exec(raw)) !== null) {
    const openIdx = raw.indexOf("[", match.index + match[0].length - 1);
    const balanced = extractBalanced(raw, openIdx, "[", "]");
    if (!balanced) continue;
    idx++;
    const sceneObjs = splitTopLevelObjects(balanced.text);
    const scenes = sceneObjs
      .map((obj, sIdx) => parseSceneBlock(obj, `p${idx}-s${sIdx + 1}`))
      .filter((s) => s.mood || s.environment || s.backdropImage || s.shotType || s.durationSec !== undefined);
    if (scenes.length > 0) {
      parts.push({ label: `Part ${idx}`, scenes });
    }
    regex.lastIndex = balanced.endIdx + 1;
  }
  return { kind: "episode", parts };
}

function cameraDirection(cam = {}) {
  if (cam.preset) return cam.preset;
  const dz = (cam.endZoom ?? 1.1) - (cam.startZoom ?? 1.0);
  const dx = (cam.endX ?? 0) - (cam.startX ?? 0);
  if (Math.abs(dx) > 30) return dx > 0 ? "pan-right" : "pan-left";
  if (Math.abs(dz) < 0.02) return "static";
  return dz > 0 ? "zoom-in" : "zoom-out";
}

function hasDistinctVfx(s) {
  return Boolean(
    (s.foreground && s.foreground !== "none") ||
    (s.rainIntensity && s.rainIntensity > 0.1) ||
    s.rainOnGlass ||
    (s.particles && s.particles !== "none" && s.particles !== "dust") ||
    s.swingingLamp ||
    (s.godRaysIntensity && s.godRaysIntensity > 0.1) ||
    s.flashlightSweep ||
    (s.heartbeatIntensity && s.heartbeatIntensity > 0.1) ||
    s.glitchAtSec !== undefined
  );
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.target) {
    console.error("Usage: node scripts/audit-visuals.mjs <episode.ts|scenes-manifest.json> [--public=public] [--strict]");
    process.exit(1);
  }

  const loaded = loadPartsFromFile(opts.target);
  if (loaded.parts.length === 0) {
    console.error(`No scene arrays found in ${opts.target}.`);
    process.exit(1);
  }

  const errors = [];
  const warnings = [];
  const allTransitions = new Set();
  const backdropUsage = new Map();
  let totalScenes = 0;
  let hybridScenes = 0;
  let videoScenes = 0;

  const isManifest = loaded.kind === "manifest";

  for (const part of loaded.parts) {
    const scenes = part.scenes;
    totalScenes += scenes.length;

    if (!isManifest) {
      if (scenes.length < 7) {
        errors.push(`${part.label}: only ${scenes.length} cuts (minimum 7, recommended 10-14 for 3-5.5s pacing).`);
      } else if (scenes.length < 10) {
        warnings.push(`${part.label}: ${scenes.length} cuts (aim for 10-14 cuts per 60s Part to avoid slideshow pacing).`);
      }
    } else if (scenes.length < 12) {
      warnings.push(`Manifest has only ${scenes.length} unique backdrops (v2.0 recommends 12-18 per 3-Part episode).`);
    }

    const moods = new Set();
    const shotTypes = new Set();
    const angles = new Set();
    let vfxCount = 0;

    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const prev = i > 0 ? scenes[i - 1] : null;
      const prev2 = i > 1 ? scenes[i - 2] : null;
      const tag = `${part.label}/${s.id}`;

      if (s.mood) moods.add(s.mood);
      if (s.shotType) shotTypes.add(s.shotType);
      if (s.cameraAngle) angles.add(s.cameraAngle);
      if (s.transitionType) allTransitions.add(s.transitionType);
      if (hasDistinctVfx(s)) vfxCount++;

      const media = s.backdropVideo || s.backdropImage;
      if (s.backdropVideo) videoScenes++;
      if (media) {
        hybridScenes++;
        backdropUsage.set(media, (backdropUsage.get(media) || 0) + 1);
      }

      if (!isManifest && s.durationSec !== undefined) {
        if (s.durationSec > 6.5) {
          errors.push(`${tag}: duration ${s.durationSec}s exceeds 6.5s max hold — split into a reaction/macro/POV cutaway.`);
        } else if (s.durationSec > 5.5) {
          warnings.push(`${tag}: duration ${s.durationSec}s is slightly long (target 3.0-5.5s).`);
        }
      }

      // Consecutive repeat checks
      if (prev) {
        if (!isManifest && s.backdropImage && prev.backdropImage === s.backdropImage && !s.backdropVideo) {
          errors.push(`${tag}: repeats exact same backdropImage ("${s.backdropImage}") back-to-back.`);
        }
        if (s.shotType && prev.shotType === s.shotType) {
          errors.push(`${tag}: repeats shotType "${s.shotType}" back-to-back.`);
        }
      }
      // v2.1.0 Camera Blocking QA: discourage sideways walk across receding approach-threshold paths
      if (!isManifest && s.shotType === "approach-threshold" && Array.isArray(s.actors)) {
        for (const a of s.actors) {
          if (a.action === "walk" && (a.type === "protagonist" || a.type === "companion")) {
            warnings.push(`${tag}: actor "${a.id}" uses sideways "walk" on approach-threshold — prefer rear-3/4 "walk-away"/"climb-away" + endScale for receding paths/stairs.`);
          }
        }
      }
      if (prev && prev2) {
        if (s.mood && prev.mood === s.mood && prev2.mood === s.mood) {
          warnings.push(`${tag}: 3 consecutive scenes share mood "${s.mood}" — shift color lighting.`);
        }
        if (s.cameraAngle && prev.cameraAngle === s.cameraAngle && prev2.cameraAngle === s.cameraAngle) {
          errors.push(`${tag}: 3 consecutive scenes share cameraAngle "${s.cameraAngle}" — vary angle (low/high/macro/through-gap).`);
        }
        if (!isManifest) {
          const d0 = cameraDirection(s.camera);
          const d1 = cameraDirection(prev.camera);
          const d2 = cameraDirection(prev2.camera);
          if (d0 === d1 && d1 === d2) {
            warnings.push(`${tag}: 3 consecutive scenes share camera motion "${d0}" — alternate camera presets.`);
          }
        }
      }

      // Off-screen absolute coordinate guard
      if (!isManifest && s.camera) {
        for (const axis of ["startX", "endX"]) {
          const val = s.camera[axis];
          if (val !== undefined && Math.abs(val) > 160) {
            errors.push(`${tag}: camera.${axis}=${val} looks like an absolute pixel coordinate! Use relative delta (-75..+75) and set focusX instead.`);
          }
        }
      }

      // Asset existence check
      if (opts.publicDir && !isManifest) {
        for (const asset of [s.backdropImage, s.backdropVideo].filter(Boolean)) {
          const full = path.join(opts.publicDir, asset);
          if (!fs.existsSync(full)) {
            errors.push(`${tag}: missing asset file "${full}".`);
          }
        }
      }
    }

    if (moods.size < 2 && scenes.length >= 4) {
      errors.push(`${part.label}: only ${moods.size} mood palette(s) — use at least 3 distinct moods per Part.`);
    } else if (moods.size < 3 && scenes.length >= 6) {
      warnings.push(`${part.label}: only ${moods.size} mood palettes (recommended >= 3).`);
    }

    if (shotTypes.size > 0 && shotTypes.size < 5 && scenes.length >= 8) {
      warnings.push(`${part.label}: only ${shotTypes.size} distinct shotTypes (recommended >= 5).`);
    }
    if (angles.size > 0 && angles.size < 4 && scenes.length >= 8) {
      warnings.push(`${part.label}: only ${angles.size} distinct cameraAngles (recommended >= 4).`);
    }
    if (!isManifest && vfxCount < Math.min(3, Math.floor(scenes.length / 3))) {
      warnings.push(`${part.label}: only ${vfxCount} scene(s) use foreground framing or atmospheric VFX beyond default dust.`);
    }
  }

  // Recycling & coverage checks (scales proportionally for long-form > 45-scene episodes)
  const reuseErrThreshold = totalScenes > 45 ? Math.max(6, Math.ceil(totalScenes / 6.5)) : 4;
  const reuseWarnThreshold = totalScenes > 45 ? Math.max(4, Math.ceil(totalScenes / 9)) : 3;
  for (const [asset, count] of backdropUsage.entries()) {
    if (count >= reuseErrThreshold) {
      errors.push(`Asset "${asset}" is recycled ${count} times across ${totalScenes} scenes (max < ${reuseErrThreshold}).`);
    } else if (count >= reuseWarnThreshold && !isManifest) {
      warnings.push(`Asset "${asset}" is recycled ${count} times — consider generating an alternate angle or macro cutaway.`);
    }
  }

  const coveragePct = totalScenes > 0 ? Math.round((hybridScenes / totalScenes) * 100) : 0;
  if (!isManifest && !opts.allowSvgOnly && coveragePct < 60) {
    errors.push(`Hybrid backdrop coverage is only ${coveragePct}% (${hybridScenes}/${totalScenes}). Target >= 70% with backdropImage/backdropVideo (or pass --allow-svg-only).`);
  } else if (!isManifest && !opts.allowSvgOnly && coveragePct < 75) {
    warnings.push(`Hybrid backdrop coverage is ${coveragePct}% (recommended >= 75%).`);
  }

  if (!isManifest && totalScenes >= 10 && allTransitions.size < 3) {
    warnings.push(`Only ${allTransitions.size} distinct transitionType(s) used (mix cut, crossfade, lamp-flicker, mist-wipe, black-beat, whip-blur, flash-cut, glitch-cut).`);
  }

  const score = Math.max(0, Math.min(100, 100 - errors.length * 14 - warnings.length * 4));

  console.log(`\n=============================================================`);
  console.log(`  DODIT Film Skills v2.1 — Visual Variety & Camera Blocking Audit`);
  console.log(`  Target  : ${opts.target} (${loaded.parts.length} section(s), ${totalScenes} scene(s))`);
  console.log(`  Hybrid  : ${coveragePct}% (${hybridScenes - videoScenes} images, ${videoScenes} video clips)`);
  console.log(`  Score   : ${score}/100  |  Errors: ${errors.length}  |  Warnings: ${warnings.length}`);
  console.log(`=============================================================\n`);

  if (errors.length > 0) {
    console.log("ERRORS (fix before rendering):");
    for (const e of errors) console.log(`  [ERR]  ${e}`);
    console.log("");
  }
  if (warnings.length > 0) {
    console.log("WARNINGS (recommended polish):");
    for (const w of warnings) console.log(`  [WARN] ${w}`);
    console.log("");
  }
  if (errors.length === 0 && warnings.length === 0) {
    console.log("PASS — Strong visual pacing, angle variety, and mood diversity!\n");
  }

  if (errors.length > 0 || (opts.strict && warnings.length > 0)) {
    process.exit(1);
  }
}

main();
