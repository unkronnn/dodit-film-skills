import React from "react";
import {
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evaluateCamera } from "./cameraPresets";
import { ScreenPostFx, SvgAtmosphericVfx } from "./CinematicVfx";
import { ForegroundFrames } from "./ForegroundFrames";
import { DEFAULT_MOOD_PALETTES, resolveMoodPalette, resolveStylePack } from "./palettes";
import {
  AspectMode,
  CameraPlan,
  ForegroundFrameKind,
  MoodPalette,
  ParticleKind,
  SceneTransitionType,
  StylePackId,
} from "./types";

export { DEFAULT_MOOD_PALETTES };

export interface HybridCinemaStageProps {
  aspect: AspectMode;
  /** Mood palette object (v1.1) or mood string ID from 12 built-in palettes (v2.0) */
  palette?: MoodPalette;
  mood?: string;
  stylePack?: StylePackId;
  camera: CameraPlan;
  sceneDurationFrames: number;
  /** Painterly 2D illustration path inside public/ for Hybrid Cinema Mode */
  backdropImage?: string;
  /** Optional 3-6s motion-video clip inside public/ (e.g. AI image-to-video hook/climax MP4) */
  backdropVideo?: string;
  /** Optional mid-plane transparent cutout/illustration for 2.5D parallax separation */
  midLayerImage?: string;
  backdropTintOpacity?: number;
  focusX?: number;
  foreground?: ForegroundFrameKind;
  mistDensity?: number;
  rainIntensity?: number;
  rainOnGlass?: boolean;
  particles?: ParticleKind;
  lampFlicker?: number;
  swingingLamp?: boolean;
  godRaysIntensity?: number;
  flashlightSweep?: boolean;
  lightningIntensity?: number;
  heartbeatIntensity?: number;
  glitchAtSec?: number;
  lightsOutAtSec?: number;
  transitionType?: SceneTransitionType;
  /** Disable entry transition (e.g. Scene 1 when a Frame 0-2 auto cover is placed on top) */
  fadeIn?: boolean;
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

/**
 * Deterministic storm lightning pulse (render-safe in Remotion — zero Math.random).
 */
function computeLightningFlash(timeSec: number, intensity: number): number {
  if (intensity <= 0.02) return 0;
  const cycle = timeSec % 4.6;
  const hit1 = cycle > 1.35 && cycle < 1.52 ? Math.sin(((cycle - 1.35) / 0.17) * Math.PI) : 0;
  const hit2 =
    cycle > 1.62 && cycle < 1.74 ? Math.sin(((cycle - 1.62) / 0.12) * Math.PI) * 0.72 : 0;
  return Math.max(hit1, hit2) * intensity;
}

/**
 * Compute scene entry opacity for backwards compatibility and wrapper callers.
 */
export function computeEntryOpacity(
  frame: number,
  transitionType: SceneTransitionType = "crossfade"
): number {
  switch (transitionType) {
    case "cut":
    case "flash-cut":
    case "whip-blur":
    case "glitch-cut":
      return 1;
    case "black-beat":
      return frame < 4 ? 0 : interpolate(frame, [4, 10], [0, 1], { extrapolateRight: "clamp" });
    case "lamp-flicker":
      if (frame < 2) return 0.08;
      if (frame < 4) return 0.9;
      if (frame < 6) return 0.18;
      if (frame < 9) return 0.96;
      return 1;
    case "mist-wipe":
      return interpolate(frame, [0, 14], [0.25, 1], { extrapolateRight: "clamp" });
    case "crossfade":
    default:
      return interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  }
}

/**
 * HybridCinemaStage (DODIT Film Skills v2.0):
 * - True 2.5D multi-plane depth: backdrop (image or <OffthreadVideo>) -> midLayer -> SVG stage/actors -> foreground framer
 * - 11 eased CameraMotionPresets + beat-synced zoom punch + handheld breathing
 * - Mathematically guaranteed overscan bleed in both 9:16 and 16:9 (zero black edges on pan/tilt/shake)
 * - 8 active entry transitions (cut, crossfade, lamp-flicker, mist-wipe, black-beat, whip-blur, flash-cut, glitch-cut)
 * - 6 Visual Style Packs + 12 Mood Palettes + layered VFX (mist banks, rain, rain-on-glass, embers/ash/fireflies, grain, scanlines, glitch, heartbeat)
 */
export const HybridCinemaStage: React.FC<HybridCinemaStageProps> = ({
  aspect,
  palette: paletteProp,
  mood = "moonlit-mist",
  stylePack: stylePackId,
  camera,
  sceneDurationFrames,
  backdropImage,
  backdropVideo,
  midLayerImage,
  backdropTintOpacity = 0.28,
  focusX = 960,
  foreground = "none",
  mistDensity = 0.4,
  rainIntensity = 0,
  rainOnGlass = false,
  particles = "dust",
  lampFlicker = 0.5,
  swingingLamp = false,
  godRaysIntensity = 0,
  flashlightSweep = false,
  lightningIntensity = 0,
  heartbeatIntensity = 0,
  glitchAtSec,
  lightsOutAtSec,
  transitionType = "crossfade",
  fadeIn = true,
  showLetterbox = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, sceneDurationFrames)));

  const palette = paletteProp ?? resolveMoodPalette(mood);
  const stylePack = resolveStylePack(stylePackId);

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
      [1, 0.12],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
  }

  const cam = evaluateCamera(camera, progress, timeSec);
  const { camX, camY, camZoom, shakeX, shakeY, dutchDeg, maxPanX, maxPanY, shakeAmp } = cam;

  const isVertical = aspect === "9:16";
  const viewW = isVertical ? 840 : 1920;
  const viewH = isVertical ? 1493 : 1080;
  const baseViewX = isVertical ? Math.max(0, Math.min(1920 - viewW, focusX - viewW / 2)) : 0;
  const baseViewY = isVertical ? -190 : 0;

  const effW = viewW / camZoom;
  const effH = viewH / camZoom;
  const vx = baseViewX + (viewW - effW) / 2 + camX + shakeX;
  const vy = baseViewY + (viewH - effH) / 2 + camY + shakeY;

  const parallaxOffsetX = (camX + (focusX - 960) * 0.25) * 0.6;
  const focusPctX = Math.max(12, Math.min(88, (focusX / 1920) * 100));

  // Guaranteed overscan bleed so translate3d pan + shake + Dutch tilt NEVER expose blank edges
  const rad = (Math.abs(dutchDeg) * Math.PI) / 180;
  const tiltBleed = Math.abs(dutchDeg) > 0.05 ? Math.cos(rad) + Math.sin(rad) * (isVertical ? 1.78 : 1.0) : 1;
  const panShiftFracX = ((maxPanX + shakeAmp * 1.5) * 0.55) / (isVertical ? 540 : 960);
  const panShiftFracY = ((maxPanY + shakeAmp * 1.5) * 0.55) / (isVertical ? 960 : 540);
  const minSafeBleed = (isVertical ? 1.24 : 1.06) + Math.max(panShiftFracX, panShiftFracY) * 1.35;
  const imgScale = Math.max(camZoom * tiltBleed, minSafeBleed * tiltBleed);

  // Active transition kinematics (actually applied in v2.0!)
  const activeTransition: SceneTransitionType = fadeIn ? transitionType : "cut";
  const entryOpacity = fadeIn ? computeEntryOpacity(frame, activeTransition) : 1;

  const whipProgress =
    activeTransition === "whip-blur"
      ? interpolate(frame, [0, 9], [1, 0], {
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 0;
  const whipOffsetX = whipProgress * (isVertical ? 190 : 320);
  const whipBlurPx = whipProgress * 12;

  const flashCutOpacity =
    activeTransition === "flash-cut"
      ? interpolate(frame, [0, 2, 10], [0.95, 0.78, 0], { extrapolateRight: "clamp" })
      : 0;

  const mistWipeProgress =
    activeTransition === "mist-wipe"
      ? interpolate(frame, [0, 20], [0, 1], {
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 1;

  const glitchEntryStrength =
    activeTransition === "glitch-cut"
      ? interpolate(frame, [0, 8], [0.95, 0], { extrapolateRight: "clamp" })
      : 0;
  const glitchCueStrength =
    glitchAtSec !== undefined && Math.abs(timeSec - glitchAtSec) < 0.28
      ? Math.max(0, 1 - Math.abs(timeSec - glitchAtSec) / 0.28)
      : 0;
  const glitchStrength = Math.max(glitchEntryStrength, glitchCueStrength);

  const hasBackdrop = Boolean(backdropVideo || backdropImage);
  const beamOriginX = isVertical ? focusX : 960;

  const backdropStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    transform: `translate3d(${(-(camX + shakeX) * 0.48 + whipOffsetX).toFixed(2)}px, ${(-(camY + shakeY) * 0.48).toFixed(2)}px, 0) scale(${imgScale.toFixed(4)}) rotate(${dutchDeg.toFixed(2)}deg)`,
    transformOrigin: `${focusPctX}% 50%`,
    filter: `${stylePack.cssFilter} brightness(${(lightsOutFactor * (0.94 + flickerWave * 0.04 * lampFlicker) + lightningFlash * 0.55).toFixed(3)})${whipBlurPx > 0.2 ? ` blur(${whipBlurPx.toFixed(1)}px)` : ""}`,
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: palette.edge,
        overflow: "hidden",
        opacity: entryOpacity,
      }}
    >
      {/* Layer 1: Hybrid Backdrop (AI Painterly Image OR Motion Video Clip) */}
      {hasBackdrop && (
        <div style={backdropStyle}>
          {backdropVideo ? (
            <OffthreadVideo
              src={staticFile(backdropVideo)}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${focusPctX}% 50%`,
              }}
            />
          ) : (
            backdropImage && (
              <Img
                src={staticFile(backdropImage)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: `${focusPctX}% 50%`,
                }}
              />
            )
          )}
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

      {/* Layer 1.5: Optional Mid-Plane Parallax Cutout (1.35x relative speed vs far backdrop) */}
      {midLayerImage && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            transform: `translate3d(${(-(camX + shakeX) * 0.72 + whipOffsetX * 1.15).toFixed(2)}px, ${(-(camY + shakeY) * 0.65).toFixed(2)}px, 0) scale(${(imgScale * 1.03).toFixed(4)}) rotate(${dutchDeg.toFixed(2)}deg)`,
            transformOrigin: `${focusPctX}% 50%`,
            filter: `${stylePack.cssFilter} brightness(${(lightsOutFactor * (0.95 + flickerWave * 0.04 * lampFlicker)).toFixed(3)})`,
          }}
        >
          <Img
            src={staticFile(midLayerImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${focusPctX}% 50%`,
            }}
          />
        </div>
      )}

      {/* Layer 2: Animated SVG Stage (Environments + Silhouettes + Volumetric VFX + Foreground Framers) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform:
            Math.abs(dutchDeg) > 0.05 || whipOffsetX > 0.5
              ? `translate3d(${whipOffsetX.toFixed(1)}px, 0, 0) scale(${tiltBleed.toFixed(4)}) rotate(${dutchDeg.toFixed(2)}deg)`
              : undefined,
          filter: whipBlurPx > 0.2 ? `blur(${(whipBlurPx * 0.6).toFixed(1)}px)` : undefined,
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
            <radialGradient id="v2-atmosphere" cx="50%" cy="38%" r={`${(60 * flicker).toFixed(2)}%`}>
              <stop offset="0%" stopColor={palette.core} stopOpacity={0.92 * lightsOutFactor} />
              <stop offset="38%" stopColor={palette.mid} stopOpacity={0.86 * lightsOutFactor} />
              <stop offset="76%" stopColor={palette.outer} stopOpacity={0.96} />
              <stop offset="100%" stopColor={palette.edge} stopOpacity={1} />
            </radialGradient>

            <radialGradient id="v2-mist-puff" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.core} stopOpacity={0.34 * lightsOutFactor} />
              <stop offset="55%" stopColor={palette.core} stopOpacity={0.14 * lightsOutFactor} />
              <stop offset="100%" stopColor={palette.core} stopOpacity={0} />
            </radialGradient>

            <filter id="v2-mist-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="24" />
            </filter>

            <filter id="v2-far-blur" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>

            <filter id="v2-mid-blur" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>

            <filter id="v2-beam-soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5.5" />
            </filter>

            <filter id="v2-beam-blur" x="-35%" y="-25%" width="170%" height="150%">
              <feGaussianBlur stdDeviation="20" />
            </filter>

            <filter id="v2-beam-heavy" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="34" />
            </filter>

            <filter id="v2-soft-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="4.2" />
            </filter>

            <radialGradient id="v2-torch-lens-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="28%" stopColor="#fff4cf" stopOpacity="0.78" />
              <stop offset="62%" stopColor="#ffd98a" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="v2-torch-core-grad" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#fffef4" stopOpacity="0.88" />
              <stop offset="28%" stopColor="#f0f5ff" stopOpacity="0.52" />
              <stop offset="68%" stopColor="#d2e4f8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#d2e4f8" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="flashlight-beam-grad" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#fff7df" stopOpacity="0.58" />
              <stop offset="38%" stopColor="#dbe8f5" stopOpacity="0.24" />
              <stop offset="78%" stopColor="#bfd6ea" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#bfd6ea" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="v2-pov-torch-hotspot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fffef4" stopOpacity={0.56 * lightsOutFactor} />
              <stop offset="26%" stopColor="#eef4ff" stopOpacity={0.34 * lightsOutFactor} />
              <stop offset="60%" stopColor="#c8dcf0" stopOpacity={0.11 * lightsOutFactor} />
              <stop offset="100%" stopColor="#c8dcf0" stopOpacity={0} />
            </radialGradient>

            <radialGradient id="v2-pov-torch-spill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e8f0f8" stopOpacity={0.22 * lightsOutFactor} />
              <stop offset="52%" stopColor="#b8cde0" stopOpacity={0.08 * lightsOutFactor} />
              <stop offset="100%" stopColor="#b8cde0" stopOpacity={0} />
            </radialGradient>

            <linearGradient id="v2-flashlight-cone" x1="0.5" y1="1" x2="0.5" y2="0">
              <stop offset="0%" stopColor="#eef5ff" stopOpacity={0.26 * lightsOutFactor} />
              <stop offset="48%" stopColor="#cde0f2" stopOpacity={0.1 * lightsOutFactor} />
              <stop offset="100%" stopColor="#cde0f2" stopOpacity={0} />
            </linearGradient>

            <linearGradient id="v2-lamp-cone" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#fff0c2" stopOpacity={0.42} />
              <stop offset="55%" stopColor={palette.accent ?? "#e6b467"} stopOpacity={0.12} />
              <stop offset="100%" stopColor={palette.accent ?? "#e6b467"} stopOpacity={0} />
            </linearGradient>

            <linearGradient id="v2-godray" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor={palette.dust} stopOpacity={0.42} />
              <stop offset="70%" stopColor={palette.core} stopOpacity={0.08} />
              <stop offset="100%" stopColor={palette.core} stopOpacity={0} />
            </linearGradient>

            <radialGradient id="lantern-halo-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffdfa0" stopOpacity="0.62" />
              <stop offset="35%" stopColor="#f6b858" stopOpacity="0.32" />
              <stop offset="72%" stopColor="#e5973b" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#e5973b" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="kretek-ember-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff9b52" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#e84b1e" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#c42b10" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Pure-SVG sky canvas when no backdrop image/video is supplied */}
          {!hasBackdrop && (
            <>
              <rect x="-400" y="-420" width="2720" height="1960" fill={palette.edge} />
              <rect x="-400" y="-420" width="2720" height="1960" fill="url(#v2-atmosphere)" />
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

          {/* Volumetric VFX Pack */}
          <SvgAtmosphericVfx
            palette={palette}
            timeSec={timeSec}
            lightsOutFactor={lightsOutFactor}
            mistDensity={mistDensity}
            rainIntensity={rainIntensity}
            rainOnGlass={rainOnGlass}
            particles={particles}
            flashlightSweep={flashlightSweep}
            swingingLamp={swingingLamp}
            godRaysIntensity={godRaysIntensity}
            beamOriginX={beamOriginX}
            flicker={flicker}
          />

          {/* Near-Plane Occlusion Foreground Framer */}
          <ForegroundFrames
            kind={foreground}
            aspect={aspect}
            parallaxOffsetX={parallaxOffsetX}
            timeSec={timeSec}
            edgeColor={palette.edge}
          />
        </svg>
      </div>

      {/* Deterministic Storm Lightning Overlay */}
      {lightningFlash > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#dceee8",
            opacity: lightningFlash * 0.36,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Real Sweeping Mist-Wipe Entry Curtain */}
      {activeTransition === "mist-wipe" && mistWipeProgress < 0.99 && (
        <div
          style={{
            position: "absolute",
            inset: "-10%",
            pointerEvents: "none",
            transform: `translateX(${interpolate(mistWipeProgress, [0, 1], [-10, 115]).toFixed(1)}%)`,
            background: `linear-gradient(90deg, transparent 0%, ${palette.core} 28%, ${palette.edge} 58%, transparent 100%)`,
            opacity: interpolate(mistWipeProgress, [0, 0.25, 1], [0.95, 0.9, 0]),
            filter: "blur(36px)",
          }}
        />
      )}

      {/* Flash-Cut Burst Overlay */}
      {flashCutOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#fff8eb",
            opacity: flashCutOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Screen-Space Optical Post-FX (Grain, Scanlines, Heartbeat, Glitch) */}
      <ScreenPostFx
        frame={frame}
        timeSec={timeSec}
        grainOpacity={stylePack.grainOpacity}
        scanlines={stylePack.scanlines}
        heartbeatIntensity={heartbeatIntensity}
        glitchStrength={glitchStrength}
      />

      {/* Optical Cinema Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: isVertical
            ? `radial-gradient(ellipse 84% 70% at 50% 46%, rgba(0,0,0,0) 40%, rgba(4,9,8,${(0.5 * stylePack.vignetteStrength).toFixed(2)}) 76%, rgba(3,6,5,${stylePack.vignetteStrength.toFixed(2)}) 100%)`
            : `radial-gradient(ellipse 78% 80% at 50% 48%, rgba(0,0,0,0) 44%, rgba(4,9,8,${(0.46 * stylePack.vignetteStrength).toFixed(2)}) 78%, rgba(3,6,5,${stylePack.vignetteStrength.toFixed(2)}) 100%)`,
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
