export type AspectMode = "9:16" | "16:9";

export type SceneTransitionType =
  | "crossfade"
  | "cut"
  | "lamp-flicker"
  | "mist-wipe"
  | "black-beat";

export interface MoodPalette {
  core: string;
  mid: string;
  outer: string;
  edge: string;
  mist: string;
  dust: string;
  rim: string;
}

export interface CameraPlan {
  /** Small relative horizontal pan delta (-75 to +75). NEVER pass absolute 0..1920 pixels here. */
  startX: number;
  endX: number;
  /** Small relative vertical pan delta (-45 to +45). */
  startY?: number;
  endY?: number;
  /** Recommended zoom range: 1.02 to 1.32 */
  startZoom: number;
  endZoom: number;
  /** Handheld camera tremble intensity (0 = locked, 1.5 = tense POV, 3-4 = terror climax) */
  shakeIntensity?: number;
  /** Optional Dutch tilt in degrees (-4.5 to +4.5) for psychological dread or climax reveals */
  dutchAngleDeg?: number;
}

export interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
  speaker?: string;
}

export interface SfxCue {
  atSec: number;
  /** Path inside public/ (e.g., "sfx/ep01/door_creak.mp3") */
  file: string;
  volume?: number;
}

export interface SceneSpec {
  id: string;
  durationSec: number;
  /** Identifier for your pure SVG environment layer (or "hybrid-only" when using backdropImage alone) */
  environment: string;
  /** Mood palette key defined in your studio's MOOD_PALETTES record */
  mood: string;
  camera: CameraPlan;
  /**
   * Optional Hybrid Cinema v1.1 painterly 2D illustration inside public/
   * (e.g. "scenes/ep01/bedroom-wide.jpg"). Animated with Ken Burns 2.5D pan/zoom + atmospheric VFX!
   */
  backdropImage?: string;
  /** Color-grade wash strength over backdropImage (0 = raw art, 0.25-0.45 = unified dark mood) */
  backdropTintOpacity?: number;
  /** Focal X point (0..1920) prioritized when cropping 9:16 vertical */
  focusX?: number;
  mistDensity?: number;
  rainIntensity?: number;
  lampFlicker?: number;
  /** Optional sweeping volumetric flashlight beam across the scene */
  flashlightSweep?: boolean;
  /** Optional periodic storm lightning flashes (0..1) */
  lightningIntensity?: number;
  /** Optional dramatic power/lamp shutoff timestamp (seconds from scene start) */
  lightsOutAtSec?: number;
  /** Scene entry transition grammar */
  transitionType?: SceneTransitionType;
  sfxCues?: SfxCue[];
}

export interface PartSpec {
  partNumber: 1 | 2 | 3;
  title: string;
  chapterLabel: string;
  voiceoverFile?: string;
  ambientFile?: string;
  /** 9:16 cover JPEG inside public/ rendered on Frame 0-2 so TikTok/IG/Shorts/Threads auto-use it */
  coverImageFile?: string;
  durationSec: number;
  scenes: SceneSpec[];
  captions: CaptionCue[];
  cliffhangerText?: string;
}

export interface EpisodeSpec {
  id: string;
  seriesTitle: string;
  regionLabel: string;
  subtitleTagline: string;
  watermark: string;
  fps: number;
  introSec: number;
  chapterCardSec: number;
  outroSec: number;
  closingQuote: string;
  subtitleMode?: "progressive" | "static";
  /** Default 0.5 so voiceover always dominates over ambient and SFX */
  sfxGain?: number;
  fullCoverVerticalFile?: string;
  fullThumbnailHorizontalFile?: string;
  parts: [PartSpec, PartSpec, PartSpec];
}
