import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveStylePack } from "./palettes";
import { AspectMode, SceneOverlayText, StylePackId } from "./types";

/**
 * Editorial Film Chrome Overlay (DODIT Film Skills v2.0):
 * - Clean left-aligned title block adapting accent color to active StylePack
 * - Optional VHS Found-Footage REC indicator when stylePack === "vhs-found-footage"
 * - Subtle channel watermark shifting corners across scenes
 */
export const ChromeOverlay: React.FC<{
  aspect: AspectMode;
  seriesTitle: string;
  subHeader: string;
  watermark: string;
  sceneIndex: number;
  stylePack?: StylePackId;
  timecodeSec?: number;
}> = ({ aspect, seriesTitle, subHeader, watermark, sceneIndex, stylePack, timecodeSec = 0 }) => {
  const isVertical = aspect === "9:16";
  const grade = resolveStylePack(stylePack);

  const wmPos = sceneIndex % 2;
  const wmStyle: React.CSSProperties = isVertical
    ? wmPos === 0
      ? { top: 118, right: 56 }
      : { bottom: 168, right: 56 }
    : { top: 36, right: 58 };

  const hh = String(Math.floor(timecodeSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((timecodeSec % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(timecodeSec % 60)).padStart(2, "0");
  const recBlink = Math.floor(timecodeSec * 2) % 2 === 0;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {isVertical && (
        <div
          style={{
            position: "absolute",
            top: 72,
            left: 36,
            right: 36,
            bottom: 132,
            border: "1px solid rgba(196, 218, 204, 0.20)",
          }}
        />
      )}

      {/* Left-aligned Title Block */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 104 : 22,
          left: isVertical ? 64 : 58,
          display: "flex",
          alignItems: "center",
          gap: isVertical ? 18 : 14,
        }}
      >
        <div
          style={{
            width: isVertical ? 3 : 2.5,
            height: isVertical ? 62 : 44,
            backgroundColor: grade.accentColor,
            boxShadow: `0 0 12px ${grade.accentColor}66`,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div
            style={{
              fontFamily: "Baskerville, Didot, Georgia, serif",
              fontSize: isVertical ? 34 : 25,
              fontWeight: 600,
              letterSpacing: "0.2em",
              color: "#edf3ee",
              textTransform: "uppercase",
              textShadow: "0 2px 12px rgba(0,0,0,0.9)",
            }}
          >
            {seriesTitle}
          </div>
          <div
            style={{
              marginTop: isVertical ? 5 : 3,
              fontFamily: "'Avenir Next', 'Helvetica Neue', sans-serif",
              fontSize: isVertical ? 18 : 13,
              letterSpacing: "0.22em",
              color: "rgba(198, 218, 206, 0.78)",
              textTransform: "uppercase",
              textShadow: "0 2px 8px rgba(0,0,0,0.9)",
            }}
          >
            {subHeader}
          </div>
        </div>
      </div>

      {/* Optional VHS Camcorder HUD */}
      {grade.showVhsHud && (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 168 : 42,
            left: isVertical ? 64 : 58,
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: isVertical ? 22 : 16,
            letterSpacing: "0.14em",
            color: "rgba(235, 255, 238, 0.86)",
            textShadow: "0 2px 8px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#ff3b30",
              opacity: recBlink ? 1 : 0.25,
            }}
          />
          <span>REC {hh}:{mm}:{ss}</span>
        </div>
      )}

      {/* Subtle channel watermark */}
      <div
        style={{
          position: "absolute",
          ...wmStyle,
          fontFamily: "'Avenir Next', 'Helvetica Neue', sans-serif",
          fontSize: isVertical ? 19 : 16,
          letterSpacing: "0.14em",
          color: "rgba(202, 220, 209, 0.44)",
          textShadow: "0 1px 6px rgba(0,0,0,0.85)",
        }}
      >
        {watermark}
      </div>
    </div>
  );
};

/**
 * Per-scene diegetic overlays: location chyron, clock stamp ("02:14 WIB"), and kinetic hook headline.
 */
export const SceneDiegeticOverlay: React.FC<{
  aspect: AspectMode;
  overlay?: SceneOverlayText;
  durationFrames: number;
  accentColor?: string;
}> = ({ aspect, overlay, durationFrames, accentColor = "#e6b467" }) => {
  const frame = useCurrentFrame();
  if (!overlay || (!overlay.locationChyron && !overlay.timestamp && !overlay.hookText)) {
    return null;
  }

  const isVertical = aspect === "9:16";
  const inAlpha = interpolate(frame, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outAlpha = interpolate(frame, [Math.max(18, durationFrames - 14), durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const alpha = Math.min(inAlpha, outAlpha);
  const slideX = interpolate(frame, [4, 18], [-24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const hookScale = interpolate(frame, [2, 16], [1.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: alpha }}>
      {(overlay.locationChyron || overlay.timestamp) && (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 236 : 124,
            left: isVertical ? 64 : 64,
            transform: `translateX(${slideX.toFixed(1)}px)`,
            display: "inline-flex",
            flexDirection: "column",
            gap: 4,
            padding: isVertical ? "10px 18px" : "8px 14px",
            backgroundColor: "rgba(4, 8, 7, 0.62)",
            borderLeft: `3px solid ${accentColor}`,
            backdropFilter: "blur(4px)",
          }}
        >
          {overlay.timestamp && (
            <span
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: isVertical ? 24 : 17,
                fontWeight: 600,
                letterSpacing: "0.18em",
                color: accentColor,
              }}
            >
              {overlay.timestamp}
            </span>
          )}
          {overlay.locationChyron && (
            <span
              style={{
                fontFamily: "'Avenir Next', 'Helvetica Neue', sans-serif",
                fontSize: isVertical ? 19 : 14,
                letterSpacing: "0.2em",
                color: "#eef2ef",
                textTransform: "uppercase",
              }}
            >
              {overlay.locationChyron}
            </span>
          )}
        </div>
      )}

      {overlay.hookText && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: isVertical ? "38%" : "36%",
            display: "flex",
            justifyContent: "center",
            padding: isVertical ? "0 84px" : "0 240px",
            transform: `scale(${hookScale.toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: "Baskerville, Didot, Georgia, serif",
              fontSize: isVertical ? 58 : 48,
              fontWeight: 700,
              lineHeight: 1.18,
              letterSpacing: "0.08em",
              textAlign: "center",
              textTransform: "uppercase",
              color: "#fbf6ec",
              textShadow: "0 6px 28px rgba(0,0,0,0.96), 0 0 18px rgba(0,0,0,0.85)",
            }}
          >
            {overlay.hookText}
          </div>
        </div>
      )}
    </div>
  );
};

export const FullIntroOverlay: React.FC<{
  aspect: AspectMode;
  seriesTitle: string;
  regionLabel: string;
  subtitleTagline: string;
  accentColor?: string;
}> = ({ aspect, seriesTitle, regionLabel, subtitleTagline, accentColor = "#e6b467" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const isVertical = aspect === "9:16";
  const inA = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const outA = interpolate(frame, [durationInFrames - 16, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });
  const lift = interpolate(frame, [0, 26], [18, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 88px" : "0 200px",
        textAlign: "center",
        opacity: Math.min(inA, outA),
        transform: `translateY(${lift.toFixed(1)}px)`,
        background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(16,28,24,0.88) 0%, #040706 100%)",
      }}
    >
      <div
        style={{
          fontFamily: "'Avenir Next', sans-serif",
          fontSize: isVertical ? 22 : 16,
          letterSpacing: "0.34em",
          color: accentColor,
          textTransform: "uppercase",
        }}
      >
        {regionLabel}
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: "Baskerville, Didot, Georgia, serif",
          fontSize: isVertical ? 74 : 66,
          fontWeight: 700,
          letterSpacing: "0.18em",
          color: "#f4f1ea",
          textTransform: "uppercase",
          textShadow: "0 6px 26px rgba(0,0,0,0.92)",
        }}
      >
        {seriesTitle}
      </div>
      <div style={{ width: 96, height: 2, backgroundColor: accentColor, margin: "22px auto" }} />
      <div
        style={{
          fontFamily: "'Avenir Next', sans-serif",
          fontSize: isVertical ? 26 : 20,
          letterSpacing: "0.12em",
          color: "rgba(218, 228, 222, 0.82)",
        }}
      >
        {subtitleTagline}
      </div>
    </div>
  );
};

export const ChapterInterludeCard: React.FC<{
  aspect: AspectMode;
  chapterLabel: string;
  title: string;
  accentColor?: string;
}> = ({ aspect, chapterLabel, title, accentColor = "#e6b467" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const isVertical = aspect === "9:16";
  const inA = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const outA = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#040606",
        opacity: Math.min(inA, outA),
        padding: isVertical ? "0 80px" : "0 200px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "'Avenir Next', sans-serif",
          fontSize: isVertical ? 22 : 16,
          letterSpacing: "0.32em",
          color: accentColor,
          textTransform: "uppercase",
        }}
      >
        {chapterLabel}
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: "Baskerville, Didot, Georgia, serif",
          fontSize: isVertical ? 48 : 42,
          fontWeight: 600,
          letterSpacing: "0.12em",
          color: "#f2efe8",
        }}
      >
        {title}
      </div>
    </div>
  );
};

export const CliffhangerBanner: React.FC<{
  aspect: AspectMode;
  text: string;
  accentColor?: string;
}> = ({ aspect, text, accentColor = "#e6b467" }) => {
  const frame = useCurrentFrame();
  const isVertical = aspect === "9:16";
  const alpha = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: isVertical ? 420 : 178,
        display: "flex",
        justifyContent: "center",
        opacity: alpha,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: isVertical ? "12px 28px" : "9px 22px",
          backgroundColor: "rgba(4, 7, 6, 0.78)",
          border: `1px solid ${accentColor}88`,
          fontFamily: "'Avenir Next', sans-serif",
          fontSize: isVertical ? 24 : 18,
          fontWeight: 600,
          letterSpacing: "0.2em",
          color: accentColor,
          textTransform: "uppercase",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const ClosingOutroCard: React.FC<{
  aspect: AspectMode;
  closingQuote: string;
  watermark: string;
  accentColor?: string;
}> = ({ aspect, closingQuote, watermark, accentColor = "#e6b467" }) => {
  const frame = useCurrentFrame();
  const isVertical = aspect === "9:16";
  const alpha = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#040606",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "0 96px" : "0 260px",
        textAlign: "center",
        opacity: alpha,
      }}
    >
      <div
        style={{
          fontFamily: "Baskerville, Didot, Georgia, serif",
          fontStyle: "italic",
          fontSize: isVertical ? 40 : 34,
          lineHeight: 1.48,
          color: "#eee9de",
        }}
      >
        “{closingQuote}”
      </div>
      <div style={{ width: 64, height: 2, backgroundColor: accentColor, margin: "28px auto" }} />
      <div
        style={{
          fontFamily: "'Avenir Next', sans-serif",
          fontSize: isVertical ? 24 : 19,
          letterSpacing: "0.26em",
          color: accentColor,
          textTransform: "uppercase",
        }}
      >
        {watermark}
      </div>
    </div>
  );
};
