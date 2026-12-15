import React from "react";
import {
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AspectMode, CameraPlan, MoodPalette, SceneTransitionType } from "./types";

export const DEFAULT_MOOD_PALETTES: Record<string, MoodPalette> = {
  "moonlit-mist": {
    core: "#8ea89d",
    mid: "#2b453c",
    outer: "#0e1b17",
    edge: "#040807",
    mist: "rgba(170, 202, 188, 0.26)",
    dust: "#d4e4dc",
    rim: "rgba(182, 212, 196, 0.16)",
  },
  "corridor-dread": {
    core: "#86a29a",
    mid: "#253a37",
    outer: "#0b1413",
    edge: "#040606",
    mist: "rgba(158, 194, 182, 0.28)",
    dust: "#cbe0d8",
    rim: "rgba(172, 210, 194, 0.16)",
  },
  "ember-terror": {
    core: "#cb743e",
    mid: "#662a16",
    outer: "#170f0c",
    edge: "#040606",
    mist: "rgba(204, 128, 82, 0.24)",
    dust: "#efc094",
    rim: "rgba(234, 148, 88, 0.20)",
  },
  "cold-dawn": {
    core: "#c5d3ce",
    mid: "#627871",
    outer: "#1c2825",
    edge: "#060908",
    mist: "rgba(210, 224, 218, 0.30)",
    dust: "#e4eeea",
    rim: "rgba(216, 230, 224, 0.16)",
  },
};

export interface HybridCinemaStageProps {
  aspect: AspectMode;
  palette: MoodPalette;
  camera: CameraPlan;
  sceneDurationFrames: number;
  /** Optional painterly 2D illustration path inside public/ for Hybrid Cinema Mode */
  backdropImage?: string;
  backdropTintOpacity?: number;
  focusX?: number;
  mistDensity?: number;
  rainIntensity?: number;
  lampFlicker?: number;
  flashlightSweep?: boolean;
  lightningIntensity?: number;
  lightsOutAtSec?: number;
  transitionType?: SceneTransitionType;
  showLetterbox?: boolean;
  children?: (ctx: {
    timeSec: number;
    progress: number;
    palette: MoodPalette;
    flicker: number;
    lightsOutFactor: number;
    lightningFlash: number;
    parallaxOffsetX: number;
  }) => React.ReactNode;
}

const DUST_MOTES = Array.from({ length: 28 }, (_, i) => {
  const seed = (i + 1) * 9301 + 49297;
  return {
    id: i,
    rx: (seed * 37) % 1920,
    ry: (seed * 73) % 1080,
    r: 1.3 + ((seed * 19) % 24) / 10,
    speedX: (((seed * 11) % 20) - 10) * 1.1,
    speedY: -6 - ((seed * 23) % 14),
    phase: ((seed * 13) % 628) / 100,
  };
});

const RAIN_DROPS = Array.from({ length: 52 }, (_, i) => {
  const seed = (i + 7) * 4999 + 131;
  return {
    id: i,
    x: (seed * 29) % 2100,
    y: (seed * 61) % 1240,
    len: 28 + ((seed * 17) % 48),
    speed: 640 + ((seed * 13) % 420),
    opacity: 0.14 + ((seed * 7) % 18) / 100,
  };
});

/**
 * Deterministic storm lightning pulse (render-safe in Remotion — zero Math.random).
 */
function computeLightningFlash(timeSec: number, intensity: number): number {
  if (intensity <= 0.02) return 0;
  const cycle = timeSec % 4.6;
  const hit1 = cycle > 1.35 && cycle < 1.52 ? Math.sin(((cycle - 1.35) / 0.17) * Math.PI) : 0;
  const hit2 = cycle > 1.62 && cycle < 1.74 ? Math.sin(((cycle - 1.62) / 0.12) * Math.PI) * 0.72 : 0;
  return Math.max(hit1, hit2) * intensity;
}

/**
 * Compute scene entry opacity/overlay multiplier for varied cinematic cut grammar.
 */
export function computeEntryOpacity(
  frame: number,
  transitionType: SceneTransitionType = "crossfade"
): number {
  switch (transitionType) {
    case "cut":
      return 1;
    case "black-beat":
      return frame < 4 ? 0 : interpolate(frame, [4, 10], [0, 1], { extrapolateRight: "clamp" });
    case "lamp-flicker":
      if (frame < 2) return 0.12;
      if (frame < 4) return 0.88;
      if (frame < 6) return 0.22;
      if (frame < 9) return 0.95;
      return 1;
    case "mist-wipe":
      return interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
    case "crossfade":
    default:
      return interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  }
}

/**
 * HybridCinemaStage (DODIT Film Skills v1.1):
 * Supports BOTH painterly AI 2D scene backgrounds (`backdropImage`) AND layered SVG rigs/environments,
 * unified with 2.5D Ken Burns camera motion, Dutch tilt, rain, drifting fog, dust motes,
 * flickering practical lighting, sweeping flashlight cones, and deterministic lightning flashes.
 */
export const HybridCinemaStage: React.FC<HybridCinemaStageProps> = ({
  aspect,
  palette,
  camera,
  sceneDurationFrames,
  backdropImage,
  backdropTintOpacity = 0.28,
  focusX = 960,
  mistDensity = 0.45,
  rainIntensity = 0,
  lampFlicker = 0.55,
  flashlightSweep = false,
  lightningIntensity = 0,
  lightsOutAtSec,
  showLetterbox = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, sceneDurationFrames)));

  const flickerWave =
    Math.sin(timeSec * 3.7) * 0.45 +
    Math.sin(timeSec * 8.3 + 1.1) * 0.35 +
    Math.sin(timeSec * 15.7 + 2.4) * 0.2;
  const flicker = 1 + flickerWave * 0.055 * lampFlicker;

  const lightningFlash = computeLightningFlash(timeSec, lightningIntensity);

  let lightsOutFactor = 1;
  if (lightsOutAtSec !== undefined) {
    lightsOutFactor = interpolate(
      timeSec,
      [lightsOutAtSec - 0.12, lightsOutAtSec + 0.18],
      [1, 0.14],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
  }

  const camX = interpolate(progress, [0, 1], [camera.startX, camera.endX]);
  const camY = interpolate(progress, [0, 1], [camera.startY ?? 0, camera.endY ?? 0]);
  const camZoom = interpolate(progress, [0, 1], [camera.startZoom, camera.endZoom]);
  const dutchDeg = camera.dutchAngleDeg ?? 0;

  const shakeAmp = camera.shakeIntensity ?? 0;
  const shakeX =
    shakeAmp > 0
      ? (Math.sin(timeSec * 29.1) * 0.6 + Math.sin(timeSec * 47.3) * 0.4) * shakeAmp
      : 0;
  const shakeY =
    shakeAmp > 0
      ? (Math.cos(timeSec * 23.7) * 0.6 + Math.sin(timeSec * 53.9) * 0.4) * shakeAmp
      : 0;

  const isVertical = aspect === "9:16";
  const viewW = isVertical ? 840 : 1920;
  const viewH = isVertical ? 1493 : 1080;
  const baseViewX = isVertical
    ? Math.max(0, Math.min(1920 - viewW, focusX - viewW / 2))
    : 0;
  const baseViewY = isVertical ? -190 : 0;

  const effW = viewW / camZoom;
  const effH = viewH / camZoom;
  const vx = baseViewX + (viewW - effW) / 2 + camX + shakeX;
  const vy = baseViewY + (viewH - effH) / 2 + camY + shakeY;

  const parallaxOffsetX = (camX + (focusX - 960) * 0.25) * 0.6;
  const focusPctX = Math.max(12, Math.min(88, (focusX / 1920) * 100));
  const overscanForTilt = Math.abs(dutchDeg) > 0.1 ? 1 + Math.abs(dutchDeg) * 0.025 : 1;
  const imgScale = camZoom * overscanForTilt * (shakeAmp > 0 ? 1.03 : 1);

  // Flashlight sweep beam coordinates in canonical 1920x1080 space
  const beamAngleDeg = -22 + Math.sin(timeSec * 1.15) * 28;
  const beamOriginX = isVertical ? focusX : 960;
  const beamOriginY = 1040;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: palette.edge,
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Optional Hybrid Painterly 2D Scene Backdrop */}
      {backdropImage && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate3d(${(-(camX + shakeX) * 0.48).toFixed(2)}px, ${(-(camY + shakeY) * 0.48).toFixed(2)}px, 0) scale(${imgScale.toFixed(4)}) rotate(${dutchDeg.toFixed(2)}deg)`,
            transformOrigin: `${focusPctX}% 50%`,
            filter: `brightness(${(lightsOutFactor * (0.94 + flickerWave * 0.04 * lampFlicker) + lightningFlash * 0.55).toFixed(3)}) contrast(1.06)`,
          }}
        >
          <Img
            src={staticFile(backdropImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${focusPctX}% 50%`,
            }}
          />
          {/* Unified atmospheric color-grade wash */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(ellipse 85% 75% at 50% 44%, ${palette.mid} 0%, ${palette.outer} 68%, ${palette.edge} 100%)`,
              opacity: backdropTintOpacity,
              mixBlendMode: "multiply",
            }}
          />
        </div>
      )}

      {/* Layer 2: Animated SVG Stage (Environments + Silhouettes + Volumetric VFX) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform:
            Math.abs(dutchDeg) > 0.05
              ? `scale(${overscanForTilt.toFixed(4)}) rotate(${dutchDeg.toFixed(2)}deg)`
              : undefined,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`${vx.toFixed(2)} ${vy.toFixed(2)} ${effW.toFixed(2)} ${effH.toFixed(2)}`}
          preserveAspectRatio="xMidYMid slice"
          style={{ display: "block" }}
        >
          <defs>
            <radialGradient id="hybrid-atmosphere" cx="50%" cy="38%" r={`${(60 * flicker).toFixed(2)}%`}>
              <stop offset="0%" stopColor={palette.core} stopOpacity={0.92 * lightsOutFactor} />
              <stop offset="38%" stopColor={palette.mid} stopOpacity={0.86 * lightsOutFactor} />
              <stop offset="76%" stopColor={palette.outer} stopOpacity={0.96} />
              <stop offset="100%" stopColor={palette.edge} stopOpacity={1} />
            </radialGradient>

            <radialGradient id="hybrid-mist-puff" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.core} stopOpacity={0.26 * mistDensity * lightsOutFactor} />
              <stop offset="50%" stopColor={palette.core} stopOpacity={0.12 * mistDensity * lightsOutFactor} />
              <stop offset="100%" stopColor={palette.core} stopOpacity={0} />
            </radialGradient>

            <linearGradient id="hybrid-flashlight-cone" x1="0.5" y1="1" x2="0.5" y2="0">
              <stop offset="0%" stopColor="#fff4d2" stopOpacity={0.44 * lightsOutFactor} />
              <stop offset="45%" stopColor="#f6d186" stopOpacity={0.18 * lightsOutFactor} />
              <stop offset="100%" stopColor="#f6d186" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Pure-SVG sky canvas when backdropImage is not supplied */}
          {!backdropImage && (
            <>
              <rect x="-400" y="-420" width="2720" height="1960" fill={palette.edge} />
              <rect x="-400" y="-420" width="2720" height="1960" fill="url(#hybrid-atmosphere)" />
            </>
          )}

          {/* Custom scene environments & animated character rigs */}
          {children &&
            children({
              timeSec,
              progress,
              palette,
              flicker,
              lightsOutFactor,
              lightningFlash,
              parallaxOffsetX,
            })}

          {/* Optional Sweeping Volumetric Flashlight Beam */}
          {flashlightSweep && (
            <g transform={`translate(${beamOriginX}, ${beamOriginY}) rotate(${beamAngleDeg.toFixed(2)})`}>
              <polygon points="-28,0 28,0 320,-1280 -320,-1280" fill="url(#hybrid-flashlight-cone)" />
            </g>
          )}

          {/* Drifting Multi-Layer Mist */}
          {mistDensity > 0.05 && (
            <g>
              <ellipse
                cx={((timeSec * 36) % 2400) - 240}
                cy={890}
                rx={620}
                ry={130}
                fill="url(#hybrid-mist-puff)"
              />
              <ellipse
                cx={1920 - ((timeSec * 24 + 420) % 2300)}
                cy={840}
                rx={560}
                ry={115}
                fill="url(#hybrid-mist-puff)"
              />
            </g>
          )}

          {/* Falling Rain Streaks */}
          {rainIntensity > 0.05 && (
            <g stroke={palette.dust} strokeLinecap="round" opacity={rainIntensity * 0.65 * lightsOutFactor}>
              {RAIN_DROPS.map((drop) => {
                const yPos = ((drop.y + timeSec * drop.speed) % 1500) - 260;
                const xPos = drop.x - ((timeSec * drop.speed * 0.16) % 240);
                return (
                  <line
                    key={drop.id}
                    x1={xPos}
                    y1={yPos}
                    x2={xPos - drop.len * 0.16}
                    y2={yPos + drop.len}
                    strokeWidth={1.15}
                    opacity={drop.opacity}
                  />
                );
              })}
            </g>
          )}

          {/* Floating Atmospheric Dust Motes */}
          <g opacity={0.58 * lightsOutFactor}>
            {DUST_MOTES.map((m) => {
              const x = ((m.rx + timeSec * m.speedX + 2100) % 2100) - 90;
              const y = ((m.ry + timeSec * m.speedY + 1400) % 1400) - 200;
              const pulse = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(timeSec * 1.9 + m.phase));
              return <circle key={m.id} cx={x} cy={y} r={m.r} fill={palette.dust} opacity={pulse} />;
            })}
          </g>
        </svg>
      </div>

      {/* Deterministic Storm Lightning Overlay */}
      {lightningFlash > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#dceee8",
            opacity: lightningFlash * 0.34,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Optical Cinema Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: isVertical
            ? "radial-gradient(ellipse 84% 70% at 50% 46%, rgba(0,0,0,0) 40%, rgba(4,9,8,0.48) 76%, rgba(3,6,5,0.92) 100%)"
            : "radial-gradient(ellipse 78% 80% at 50% 48%, rgba(0,0,0,0) 44%, rgba(4,9,8,0.46) 78%, rgba(3,6,5,0.88) 100%)",
        }}
      />

      {/* Optional Widescreen 16:9 Cinema Letterbox Bars */}
      {!isVertical && showLetterbox && (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 92,
              backgroundColor: "#040606",
              borderBottom: "1px solid rgba(182, 208, 193, 0.12)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 142,
              backgroundColor: "#040606",
              borderTop: "1px solid rgba(182, 208, 193, 0.12)",
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </div>
  );
};
