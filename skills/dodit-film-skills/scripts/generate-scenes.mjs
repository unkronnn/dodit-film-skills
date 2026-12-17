#!/usr/bin/env node
/**
 * DODIT Film Skills v2.0 — Style-Locked Batch Scene Generator
 *
 * Generates 12-18 cohesive yet visually varied scene backdrops from a JSON manifest.
 * Automatically injects:
 *   - Style Pack art direction block (6 built-in packs)
 *   - Explicit Camera Angle directive (prevents repetitive eye-level rooms)
 *   - Mood Palette lighting & color cue (12 built-in moods)
 *   - Dual-aspect (16:9 + 9:16 center-safe) composition & no-text/no-watermark guards
 *
 * Providers (zero npm dependencies — uses built-in Node 18+ fetch):
 *   - gemini (default when GEMINI_API_KEY is set): Gemini Nano Banana 2.1 (v1beta/interactions)
 *   - openai (when OPENAI_API_KEY is set): OpenAI gpt-image-1
 *   - prompts (--export-prompts / --dry-run): writes a ready-to-use prompts.md for any built-in agent image tool
 *
 * Usage:
 *   GEMINI_API_KEY="..." node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json
 *   OPENAI_API_KEY="..." node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json --provider=openai
 *   node scripts/generate-scenes.mjs episodes/ep01/scenes-manifest.json --export-prompts
 */
import fs from "node:fs";
import path from "node:path";

const STYLE_PACK_PROMPTS = {
  "kabut-nusantara":
    "2D painterly dark atmospheric Indonesian folk-horror animation background, rich matte chiaroscuro brushwork, tactile architectural weathering, deep obsidian charcoal shadows paired with subtle moonlight and a single warm tungsten practical light source, fine cinematic film grain",
  "noir-ink-rain":
    "High-contrast monochrome neo-noir graphic illustration background, expressive dry-brush black ink shadows, wet reflective asphalt and glass, stark silver rim lighting with at most one muted crimson practical accent, 1950s detective thriller atmosphere, subtle film grain",
  "sepia-archive":
    "1940s vintage archival sepia-toned painterly illustration background, warm aged parchment highlights, deep umber shadows, historical colonial and Nusantara architectural accuracy, delicate antique film dust and soft vignette",
  "vhs-found-footage":
    "Gritty late-1990s handheld camcorder still frame aesthetic, raw dimly lit practical fluorescent or flashlight illumination, desaturated cool-green shadows, slightly soft analog lens optics, realistic mundane interior textures, eerie documentary stillness",
  "graphic-chiaroscuro":
    "Bold cinematic graphic novel background art, razor-sharp angular shadows, dramatic split complementary lighting (deep indigo vs saturated burnt orange), crisp architectural linework blended with rich painterly fills, high-budget animated thriller look",
  "dusk-folklore":
    "Lush hand-painted animated film background at twilight dusk, layered gouache foliage and wooden village textures, soft glowing amber lantern pools against misty violet-slate twilight sky, atmospheric depth perspective",
};

const CAMERA_ANGLE_PROMPTS = {
  "eye-level": "eye-level grounded cinematic framing with strong foreground-midground-background depth layers",
  "low-angle": "dramatic worm's-eye low-angle shot looking sharply upward so walls, trees, or doorways tower ominously overhead",
  "high-angle": "elevated high-angle shot looking downward to make the subject space feel exposed, small, and trapped",
  "birds-eye": "steep 80-degree bird's-eye overhead top-down architectural composition looking straight down across the floor or street",
  "over-the-shoulder": "tight over-the-shoulder perspective framed past a blurred dark wooden pillar, doorframe edge, or seatback on one side",
  "dutch-tilt": "unsettling 10-degree tilted Dutch-angle horizon for intense psychological dread and spatial vertigo",
  "through-gap": "claustrophobic voyeuristic framing peering narrowly through a half-open wooden door crack, parted curtain, or iron bars",
  "extreme-macro": "extreme macro close-up photography-style painterly shot with razor-shallow depth of field, rich surface texture, heavily blurred dark background",
};

const MOOD_LIGHTING_PROMPTS = {
  "moonlit-mist": "cool moonlit moss-teal mist (#1E3830) contrasting one tiny warm amber lantern glow (#E6B467)",
  "corridor-dread": "dim slate-blue interior shadows (#233036) with a failing pale overhead bulb casting long diagonal shadows",
  "ember-terror": "intense burnt-orange and deep ember-red glow (#D4733A) against pitch-black charcoal silhouettes",
  "cold-dawn": "pale misty blue-grey early dawn fog (#657C87) filtering softly after a sleepless storm night",
  "sulfur-toxic": "eerie pale chartreuse-olive volcanic sulfur haze (#4C521C) lit by dim overcast moonlight",
  "storm-indigo": "deep electric midnight-indigo storm clouds (#1E2E5C) with crisp silver-blue lightning rim reflections on wet surfaces",
  "hospital-fluorescent": "sickly sterile pale cyan-green flickering fluorescent tube light (#335E56) reflecting off glossy worn tile floors",
  "sodium-alley": "rain-slick urban night drenched in warm amber sodium-vapor streetlight pools (#E09F46) fading into dark shadows",
  "blood-crimson": "oppressive dark crimson emergency exit light (#521218) washing across deep black shadows",
  "candle-gold": "intimate flickering golden-amber candlelight (#E8BE74) illuminating close wood grain while outer corners fall into total blackness",
  "sepia-1940s": "muted vintage warm sepia and tobacco-brown archival lighting (#5E4C36) with soft dusty sunbeams",
  "ocean-abyss": "freezing deep petrol-teal maritime darkness (#143845) with pale distant lighthouse beam and choppy glossy dark water",
};

function parseArgs(argv) {
  let manifestPath = "";
  let provider = "";
  let model = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-2.1";
  let force = false;
  let exportPrompts = false;
  let limit = Infinity;

  for (const a of argv) {
    if (a.startsWith("--provider=")) provider = a.split("=")[1].trim().toLowerCase();
    else if (a.startsWith("--model=")) model = a.split("=")[1].trim();
    else if (a === "--force") force = true;
    else if (a === "--export-prompts" || a === "--dry-run") exportPrompts = true;
    else if (a.startsWith("--limit=")) limit = Math.max(1, parseInt(a.split("=")[1], 10) || Infinity);
    else if (!a.startsWith("--") && !manifestPath) manifestPath = a;
  }
  return { manifestPath, provider, model, force, exportPrompts, limit };
}

export function buildScenePrompt(scene, manifest) {
  const packId = scene.stylePack || manifest.stylePack || "kabut-nusantara";
  const styleBlock =
    manifest.stylePromptOverride || STYLE_PACK_PROMPTS[packId] || STYLE_PACK_PROMPTS["kabut-nusantara"];
  const angleBlock = CAMERA_ANGLE_PROMPTS[scene.cameraAngle || "eye-level"] || "";
  const moodBlock = MOOD_LIGHTING_PROMPTS[scene.mood || "moonlit-mist"] || "";
  const charGuard =
    scene.keepCharacterFree === false
      ? "keep any distant silhouette vague and faceless without readable faces"
      : "NO people, NO characters, NO human figures, empty environment ready for 2D animation overlay";
  const ratio = scene.aspectRatio || manifest.aspectRatio || "16:9";
  const safeCrop =
    ratio === "16:9"
      ? "widescreen 16:9 composition with the main visual anchor centered cleanly so it also crops sharply into 9:16 vertical"
      : `${ratio} vertical composition with clear breathing room at the top 16% and bottom 22% for title and subtitles`;

  const parts = [
    styleBlock,
    angleBlock,
    `Scene subject: ${scene.subject}`,
    scene.composition ? `Composition detail: ${scene.composition}` : "",
    scene.lighting ? `Lighting: ${scene.lighting}` : moodBlock ? `Color and lighting: ${moodBlock}` : "",
    charGuard,
    "NO text, NO letters, NO numbers, NO watermarks, NO logos, NO UI borders, NO split frames",
    safeCrop,
  ].filter(Boolean);

  return parts.join(". ") + ".";
}

async function generateWithGemini(prompt, aspectRatio, imageSize, model, apiKey) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
    },
    body: JSON.stringify({
      model,
      input: prompt,
      response_format: {
        type: "image",
        aspect_ratio: aspectRatio,
        image_size: imageSize,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 320)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  let b64 = data?.output_image?.data;
  if (!b64 && Array.isArray(data?.outputs)) {
    const imgOut = [...data.outputs].reverse().find((o) => o?.type === "image" && o?.data);
    b64 = imgOut?.data;
  }
  if (!b64) {
    throw new Error("Gemini API response did not contain image data.");
  }
  return Buffer.from(b64, "base64");
}

async function generateWithOpenAI(prompt, aspectRatio, apiKey) {
  const size = aspectRatio === "9:16" ? "1024x1536" : "1536x1024";
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
      prompt,
      size,
      quality: "medium",
      output_format: "png",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`OpenAI API HTTP ${res.status}: ${errText.slice(0, 320)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("OpenAI API response did not contain b64_json.");
  }
  return Buffer.from(b64, "base64");
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.manifestPath) {
    console.error("Usage: node scripts/generate-scenes.mjs <scenes-manifest.json> [--provider=gemini|openai] [--export-prompts] [--force]");
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(opts.manifestPath, "utf8"));
  const scenes = (manifest.scenes || []).slice(0, opts.limit);
  if (scenes.length === 0) {
    console.error("Manifest has no scenes.");
    process.exit(1);
  }

  const outDir = path.resolve(manifest.outDir || `public/scenes/${manifest.episodeId || "ep01"}`);
  fs.mkdirSync(outDir, { recursive: true });

  const geminiKey = process.env.GEMINI_API_KEY || "";
  const openaiKey = process.env.OPENAI_API_KEY || "";
  let provider = opts.provider;
  if (!provider) {
    if (geminiKey) provider = "gemini";
    else if (openaiKey) provider = "openai";
    else provider = "prompts";
  }
  if (opts.exportPrompts) provider = "prompts";

  console.log(`\n=============================================================`);
  console.log(`  DODIT Film Skills v2.0 — Scene Backdrop Generator`);
  console.log(`  Episode : ${manifest.episodeId || "unknown"} | Style: ${manifest.stylePack || "kabut-nusantara"}`);
  console.log(`  Scenes  : ${scenes.length} | Provider: ${provider}`);
  console.log(`  OutDir  : ${outDir}`);
  console.log(`=============================================================\n`);

  if (provider === "prompts") {
    const lines = [
      `# Style-Locked Scene Prompts — ${manifest.episodeId || "Episode"}`,
      "",
      `- **Style Pack:** \`${manifest.stylePack || "kabut-nusantara"}\``,
      `- **Target Folder:** \`${manifest.outDir || outDir}\``,
      `- **Default Aspect Ratio:** \`${manifest.aspectRatio || "16:9"}\``,
      "",
      "Generate each image using your agent's built-in image tool or run `GEMINI_API_KEY=... node scripts/generate-scenes.mjs <manifest>`.",
      "",
    ];
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i];
      const prompt = buildScenePrompt(s, manifest);
      lines.push(`## ${i + 1}. \`${s.filename}\` (${s.shotType || "shot"} · ${s.cameraAngle || "eye-level"} · ${s.mood || "moonlit-mist"})`);
      lines.push("```text");
      lines.push(prompt);
      lines.push("```");
      lines.push("");
    }
    const promptFile = path.join(outDir, "prompts.md");
    fs.writeFileSync(promptFile, lines.join("\n"), "utf8");
    console.log(`EXPORTED ${scenes.length} prompts -> ${promptFile}`);
    return;
  }

  if (provider === "gemini" && !geminiKey) {
    console.error("ERROR: GEMINI_API_KEY environment variable is required for --provider=gemini.");
    process.exit(1);
  }
  if (provider === "openai" && !openaiKey) {
    console.error("ERROR: OPENAI_API_KEY environment variable is required for --provider=openai.");
    process.exit(1);
  }

  let created = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const targetPath = path.join(outDir, s.filename);
    const label = `[${i + 1}/${scenes.length}] ${s.filename}`;

    if (!opts.force && fs.existsSync(targetPath) && fs.statSync(targetPath).size > 10 * 1024) {
      console.log(`SKIP ${label} (already exists)`);
      skipped++;
      continue;
    }

    const prompt = buildScenePrompt(s, manifest);
    const ratio = s.aspectRatio || manifest.aspectRatio || "16:9";
    const imageSize = s.imageSize || manifest.imageSize || "2K";

    let done = false;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        process.stdout.write(`GEN  ${label} (${s.cameraAngle || "eye-level"}, ${s.mood || "moonlit-mist"})... `);
        const buf =
          provider === "gemini"
            ? await generateWithGemini(prompt, ratio, imageSize, opts.model, geminiKey)
            : await generateWithOpenAI(prompt, ratio, openaiKey);
        fs.writeFileSync(targetPath, buf);
        console.log(`OK (${(buf.length / 1024).toFixed(0)} KB)`);
        created++;
        done = true;
        break;
      } catch (err) {
        const transient = err.status === 429 || err.status === 503 || err.status === 500;
        console.log(`FAIL (attempt ${attempt}): ${err.message}`);
        if (transient && attempt === 1) {
          console.log("     Waiting 12s before retry...");
          await sleep(12000);
        } else {
          break;
        }
      }
    }
    if (!done) failed++;
  }

  console.log(`\nDONE! Created: ${created} | Skipped: ${skipped} | Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("FATAL:", err.message);
  process.exit(1);
});
