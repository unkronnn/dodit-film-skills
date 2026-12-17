import { Easing, interpolate } from "remotion";
import { CameraMotionPreset, CameraPlan } from "./types";

interface PresetDefaults {
  startX: number;
  endX: number;
  startY: number;
  endY: number;
  startZoom: number;
  endZoom: number;
  shakeIntensity: number;
  dutchAngleDeg: number;
  easing: (t: number) => number;
}

const CAMERA_PRESET_MAP: Record<CameraMotionPreset, PresetDefaults> = {
  "slow-dolly-in": {
    startX: -14,
    endX: 14,
    startY: 6,
    endY: -6,
    startZoom: 1.03,
    endZoom: 1.15,
    shakeIntensity: 0,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.sin),
  },
  "pull-back-reveal": {
    startX: 10,
    endX: -10,
    startY: -8,
    endY: 8,
    startZoom: 1.24,
    endZoom: 1.03,
    shakeIntensity: 0,
    dutchAngleDeg: 0,
    easing: Easing.out(Easing.cubic),
  },
  "snap-zoom-in": {
    startX: 0,
    endX: 0,
    startY: 0,
    endY: -6,
    startZoom: 1.04,
    endZoom: 1.32,
    shakeIntensity: 2.2,
    dutchAngleDeg: 0,
    easing: Easing.out(Easing.exp),
  },
  "pan-left": {
    startX: 52,
    endX: -52,
    startY: 0,
    endY: 0,
    startZoom: 1.08,
    endZoom: 1.12,
    shakeIntensity: 0,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.quad),
  },
  "pan-right": {
    startX: -52,
    endX: 52,
    startY: 0,
    endY: 0,
    startZoom: 1.08,
    endZoom: 1.12,
    shakeIntensity: 0,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.quad),
  },
  "tilt-up-reveal": {
    startX: 0,
    endX: 0,
    startY: 36,
    endY: -34,
    startZoom: 1.08,
    endZoom: 1.16,
    shakeIntensity: 0.4,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.cubic),
  },
  "tilt-down-dread": {
    startX: 0,
    endX: 0,
    startY: -32,
    endY: 34,
    startZoom: 1.1,
    endZoom: 1.18,
    shakeIntensity: 0.5,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.cubic),
  },
  "handheld-breathe": {
    startX: -12,
    endX: 18,
    startY: 8,
    endY: -8,
    startZoom: 1.08,
    endZoom: 1.14,
    shakeIntensity: 1.4,
    dutchAngleDeg: 0,
    easing: Easing.inOut(Easing.sin),
  },
  "dutch-push": {
    startX: -8,
    endX: 8,
    startY: 4,
    endY: -10,
    startZoom: 1.06,
    endZoom: 1.28,
    shakeIntensity: 2.6,
    dutchAngleDeg: -3.2,
    easing: Easing.inOut(Easing.quad),
  },
  "whip-settle": {
    startX: -68,
    endX: 0,
    startY: 0,
    endY: 0,
    startZoom: 1.16,
    endZoom: 1.09,
    shakeIntensity: 1.0,
    dutchAngleDeg: 0,
    easing: Easing.out(Easing.exp),
  },
  "static-tension": {
    startX: 0,
    endX: 0,
    startY: 0,
    endY: 0,
    startZoom: 1.05,
    endZoom: 1.08,
    shakeIntensity: 0.35,
    dutchAngleDeg: 0,
    easing: Easing.linear,
  },
};

export interface EvaluatedCamera {
  camX: number;
  camY: number;
  camZoom: number;
  shakeX: number;
  shakeY: number;
  dutchDeg: number;
  maxPanX: number;
  maxPanY: number;
  shakeAmp: number;
}

/**
 * Evaluates a CameraPlan with smooth cinematic easing, subtle organic breathing,
 * handheld tremor, and optional beat-synced zoom punch.
 */
export function evaluateCamera(
  camera: CameraPlan,
  progress: number,
  timeSec: number
): EvaluatedCamera {
  const base = camera.preset ? CAMERA_PRESET_MAP[camera.preset] : CAMERA_PRESET_MAP["slow-dolly-in"];
  const hasExplicitCoords =
    camera.startX !== undefined ||
    camera.endX !== undefined ||
    camera.startZoom !== undefined ||
    camera.endZoom !== undefined;

  const startX = camera.startX ?? (hasExplicitCoords ? 0 : base.startX);
  const endX = camera.endX ?? (hasExplicitCoords ? 0 : base.endX);
  const startY = camera.startY ?? (hasExplicitCoords ? 0 : base.startY);
  const endY = camera.endY ?? (hasExplicitCoords ? 0 : base.endY);
  const startZoom = camera.startZoom ?? base.startZoom;
  const endZoom = camera.endZoom ?? base.endZoom;
  const shakeAmp = camera.shakeIntensity ?? base.shakeIntensity;
  const targetDutch = camera.dutchAngleDeg ?? base.dutchAngleDeg;

  const eased = base.easing(Math.min(1, Math.max(0, progress)));

  let camX = interpolate(eased, [0, 1], [startX, endX]);
  let camY = interpolate(eased, [0, 1], [startY, endY]);
  let camZoom = interpolate(eased, [0, 1], [startZoom, endZoom]);

  // Subtle handheld breathing oscillation
  if (camera.preset === "handheld-breathe" || camera.preset === "static-tension") {
    camX += Math.sin(timeSec * 1.15) * 4.5;
    camY += Math.cos(timeSec * 0.85) * 3.5;
  }

  // Optional beat-synced zoom punch (e.g. jumpscare / plot-twist reveal)
  let punchShake = 0;
  if (camera.punchAtSec !== undefined) {
    const dt = timeSec - camera.punchAtSec;
    if (dt >= 0 && dt < 0.75) {
      const punchEnv = Math.sin((Math.min(dt, 0.22) / 0.22) * (Math.PI / 2)) * Math.exp(-dt * 4.2);
      camZoom += (camera.punchZoomDelta ?? 0.14) * punchEnv;
      punchShake = 3.8 * Math.exp(-dt * 6.0);
    }
  }

  const totalShake = shakeAmp + punchShake;
  const shakeX =
    totalShake > 0
      ? (Math.sin(timeSec * 29.1) * 0.6 + Math.sin(timeSec * 47.3) * 0.4) * totalShake
      : 0;
  const shakeY =
    totalShake > 0
      ? (Math.cos(timeSec * 23.7) * 0.6 + Math.sin(timeSec * 53.9) * 0.4) * totalShake
      : 0;

  const dutchDeg =
    camera.preset === "dutch-push" ? interpolate(eased, [0, 1], [0, targetDutch]) : targetDutch;

  return {
    camX,
    camY,
    camZoom,
    shakeX,
    shakeY,
    dutchDeg,
    maxPanX: Math.max(Math.abs(startX), Math.abs(endX)) + 8,
    maxPanY: Math.max(Math.abs(startY), Math.abs(endY)) + 8,
    shakeAmp: totalShake,
  };
}
