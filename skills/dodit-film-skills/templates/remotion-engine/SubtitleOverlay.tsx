import React from "react";
import { interpolate } from "remotion";
import { AspectMode, CaptionCue } from "./types";

interface SubtitleOverlayProps {
  captions: CaptionCue[];
  currentTimeSec: number;
  aspect: AspectMode;
  mode?: "progressive" | "static";
  highlightColor?: string;
}

interface TimedWord {
  word: string;
  startSec: number;
  endSec: number;
}

interface TimedChunk {
  words: TimedWord[];
  startSec: number;
  endSec: number;
}

const BREAK_BEFORE_WORDS = new Set([
  "dan",
  "yang",
  "lalu",
  "namun",
  "tetapi",
  "sementara",
  "tanpa",
  "saat",
  "hingga",
  "agar",
  "ketika",
  "sebelum",
  "karena",
  "and",
  "but",
  "then",
  "while",
  "when",
]);

function wordSpokenWeight(word: string): number {
  const clean = word.replace(/[^a-zA-Z0-9]/g, "");
  let w = Math.max(2.6, clean.length * 0.85 + 2.0);
  if (word.includes("...") || word.includes("…")) {
    w += 4.2;
  } else if (word.endsWith(".") || word.endsWith("?") || word.endsWith("!")) {
    w += 2.6;
  } else if (word.endsWith(",")) {
    w += 2.0;
  }
  return w;
}

function buildProgressiveChunks(
  text: string,
  startSec: number,
  endSec: number,
  maxWords: number
): TimedChunk[] {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const groups: string[][] = [];
  if (rawWords.length <= maxWords) {
    groups.push(rawWords);
  } else {
    let cur: string[] = [];
    for (let i = 0; i < rawWords.length; i++) {
      const w = rawWords[i];
      const remaining = rawWords.length - i;
      const lower = w.toLowerCase().replace(/[^a-z]/g, "");
      const prev = cur.length > 0 ? cur[cur.length - 1] : "";
      const prevEndsPause = prev.endsWith(",") || prev.endsWith(".") || prev.includes("...");

      const shouldSplitEarly =
        cur.length >= Math.max(3, maxWords - 2) &&
        remaining >= 2 &&
        (prevEndsPause || BREAK_BEFORE_WORDS.has(lower));

      if (cur.length >= maxWords || shouldSplitEarly) {
        groups.push(cur);
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length > 0) {
      if (cur.length === 1 && groups.length > 0) {
        groups[groups.length - 1].push(cur[0]);
      } else {
        groups.push(cur);
      }
    }
  }

  const totalDur = Math.max(0.4, endSec - startSec);
  const groupWeights = groups.map((g) => g.reduce((acc, w) => acc + wordSpokenWeight(w), 0));
  const totalWeight = groupWeights.reduce((a, b) => a + b, 0) || 1;

  let cursor = startSec;
  return groups.map((words, gIdx) => {
    const isLast = gIdx === groups.length - 1;
    const chunkDur = isLast
      ? Math.max(0.25, endSec - cursor)
      : (groupWeights[gIdx] / totalWeight) * totalDur;
    const chunkStart = cursor;
    const chunkEnd = isLast ? endSec : cursor + chunkDur;
    cursor = chunkEnd;

    const revealSpan = Math.max(0.22, chunkDur - 0.14);
    const wWeights = words.map(wordSpokenWeight);
    const wTotal = wWeights.reduce((a, b) => a + b, 0) || 1;

    let wCursor = chunkStart;
    const timedWords: TimedWord[] = words.map((word, wIdx) => {
      const wDur = (wWeights[wIdx] / wTotal) * revealSpan;
      const ws = wCursor;
      const we = ws + wDur;
      wCursor = we;
      return { word, startSec: ws, endSec: we };
    });

    return { words: timedWords, startSec: chunkStart, endSec: chunkEnd };
  });
}

/**
 * Progressive Word-by-Word Centered Subtitle Overlay (DODIT Film Skills v1.1):
 * Keeps captions strictly centered as each word appears, prevents multi-line block pile-ups,
 * and subtly illuminates the actively spoken word.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  captions,
  currentTimeSec,
  aspect,
  mode = "progressive",
  highlightColor = "#fff7e3",
}) => {
  const active = captions.find(
    (c) => currentTimeSec >= c.startSec && currentTimeSec <= c.endSec
  );
  if (!active) return null;

  const isVertical = aspect === "9:16";

  if (mode === "static") {
    const fadeIn = interpolate(currentTimeSec, [active.startSec, active.startSec + 0.18], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fadeOut = interpolate(currentTimeSec, [active.endSec - 0.18, active.endSec], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: isVertical ? 265 : 22,
          height: isVertical ? "auto" : 112,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "0 76px" : "0 180px",
          textAlign: "center",
          pointerEvents: "none",
          opacity: Math.min(fadeIn, fadeOut),
        }}
      >
        <div
          style={{
            fontFamily: "'Avenir Next', 'Helvetica Neue', system-ui, sans-serif",
            fontSize: isVertical ? 39 : 31,
            lineHeight: 1.36,
            fontWeight: 500,
            color: "#f6f0e4",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.92), 0 0 24px rgba(0, 0, 0, 0.72)",
            maxWidth: isVertical ? 920 : 1480,
          }}
        >
          {active.text}
        </div>
      </div>
    );
  }

  const maxWordsPerChunk = isVertical ? 5 : 8;
  const chunks = buildProgressiveChunks(active.text, active.startSec, active.endSec, maxWordsPerChunk);
  const currentChunk =
    chunks.find((ch) => currentTimeSec >= ch.startSec && currentTimeSec <= ch.endSec) ??
    chunks[chunks.length - 1];
  if (!currentChunk) return null;

  const chunkFadeOut = interpolate(
    currentTimeSec,
    [currentChunk.endSec - 0.16, currentChunk.endSec],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Mount only spoken words so flex centering stays dead-center at every frame
  const visibleWords = currentChunk.words.filter((tw) => currentTimeSec >= tw.startSec - 0.03);
  if (visibleWords.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: isVertical ? 275 : 22,
        height: isVertical ? "auto" : 112,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 72px" : "0 180px",
        pointerEvents: "none",
        opacity: chunkFadeOut,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          columnGap: isVertical ? 12 : 9,
          rowGap: isVertical ? 8 : 5,
          maxWidth: isVertical ? 920 : 1480,
        }}
      >
        {visibleWords.map((tw, idx) => {
          const reveal = interpolate(currentTimeSec, [tw.startSec - 0.02, tw.startSec + 0.14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const isCurrent = currentTimeSec >= tw.startSec && currentTimeSec <= tw.endSec + 0.08;
          return (
            <span
              key={`${tw.word}-${idx}`}
              style={{
                fontFamily: "'Avenir Next', 'Helvetica Neue', system-ui, sans-serif",
                fontSize: isVertical ? 41 : 32,
                lineHeight: 1.32,
                fontWeight: isCurrent ? 650 : 500,
                color: isCurrent ? highlightColor : "#ece5d6",
                letterSpacing: "0.015em",
                textShadow: isCurrent
                  ? "0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(245, 183, 66, 0.35)"
                  : "0 2px 10px rgba(0, 0, 0, 0.94)",
                opacity: reveal,
                transform: `translateY(${((1 - reveal) * 6).toFixed(2)}px)`,
              }}
            >
              {tw.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
