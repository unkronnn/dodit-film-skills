export type AspectMode = "9:16" | "16:9";

export type SceneTransitionType =
  | "crossfade"
  | "cut"
  | "lamp-flicker"
  | "mist-wipe"
  | "black-beat"
  | "whip-blur"
  | "flash-cut"
  | "glitch-cut";

export type ShotType =
  | "wide-establishing"
  | "approach-threshold"
  | "two-shot-dialogue"
  | "tight-reaction"
  | "interior-corridor"
  | "interior-room"
  | "doorway-peek"
  | "under-door-shadow"
  | "window-reflection"
  | "macro-prop"
  | "pov-flashlight"
  | "dutch-climax"
  | "birds-eye-topdown"
  | "low-angle-tower"
  | "over-the-shoulder"
  | "keyhole-voyeur";

export type CameraAngle =
  | "eye-level"
  | "low-angle"
  | "high-angle"
  | "birds-eye"
  | "over-the-shoulder"
  | "dutch-tilt"
  | "through-gap"
  | "extreme-macro";

export type CameraMotionPreset =
  | "slow-dolly-in"
  | "pull-back-reveal"
  | "snap-zoom-in"
  | "pan-left"
  | "pan-right"
  | "tilt-up-reveal"
  | "tilt-down-dread"
  | "handheld-breathe"
  | "dutch-push"
  | "whip-settle"
  | "static-tension";

export type ForegroundFrameKind =
  | "none"
  | "foliage"
  | "doorframe"
  | "door-crack"
  | "curtains"
  | "window-bars"
  | "keyhole"
  | "tunnel-arch";

export type ParticleKind = "dust" | "embers" | "ash" | "fireflies" | "none";

export type StylePackId =
  | "kabut-nusantara"
  | "noir-ink-rain"
  | "sepia-archive"
  | "vhs-found-footage"
  | "graphic-chiaroscuro"
  | "dusk-folklore";

export type MoodPaletteId =
  | "moonlit-mist"
  | "corridor-dread"
  | "ember-terror"
  | "cold-dawn"
  | "sulfur-toxic"
  | "storm-indigo"
  | "hospital-fluorescent"
  | "sodium-alley"
  | "blood-crimson"
  | "candle-gold"
  | "sepia-1940s"
  | "ocean-abyss";

export interface MoodPalette {
  core: string;
  mid: string;
  outer: string;
  edge: string;
  mist: string;
  dust: string;
  rim: string;
  accent?: string;
}

export interface StylePackGrade {
  id: StylePackId;
  label: string;
  cssFilter: string;
  grainOpacity: number;
  scanlines: boolean;
  vignetteStrength: number;
  accentColor: string;
  subtitleHighlight: string;
  showVhsHud?: boolean;
}

export interface CameraPlan {
  /** Small relative horizontal pan delta (-75 to +75). NEVER pass absolute 0..1920 pixels here. */
  startX?: number;
  endX?: number;
  /** Small relative vertical pan delta (-45 to +45). */
  startY?: number;
  endY?: number;
  /** Recommended zoom range: 1.02 to 1.38 */
  startZoom?: number;
  endZoom?: number;
  /** Named eased motion preset (v2.0). Fills sensible defaults & non-linear easing curves. */
  preset?: CameraMotionPreset;
  /** Handheld camera tremble intensity (0 = locked, 1.5 = tense POV, 3-4 = terror climax) */
  shakeIntensity?: number;
  /** Optional Dutch tilt in degrees (-4.5 to +4.5) for psychological dread or climax reveals */
  dutchAngleDeg?: number;
  /** Optional dramatic zoom punch at a specific second (e.g. jump scare or reveal) */
  punchAtSec?: number;
  punchZoomDelta?: number;
}

export type RigActorType =
  | "protagonist"
  | "companion"
  | "elder"
  | "entity-tall"
  | "young-guard"
  | "gatekeeper"
  | "dancer-spirit"
  | "caretaker"
  | "shopkeeper"
  | "window-figure";

export type ActorAction =
  | "idle"
  | "walk"
  | "walk-away"
  | "climb-away"
  | "warn-cane"
  | "raise-lantern"
  | "freeze"
  | "crouch-tent"
  | "point-wall"
  | "loom"
  | "bend-down"
  | "run-panic"
  | "stagger"
  | "smoke-kretek"
  | "wash-face"
  | "turn-head"
  | "rise-dread"
  | "point-frame"
  | "hand-key"
  | "tap-glass";

export type ActorFraming = "full" | "medium" | "closeup";

export interface ActorPlacement {
  id: string;
  type: RigActorType;
  /** World X in 0..1920 canonical coordinates */
  x: number;
  /** World X at end of scene (optional walking/gliding translation) */
  endX?: number;
  /** World Y ground baseline in 0..1080 canonical coordinates (use ~1180-1280 for medium/closeup bust shots) */
  y: number;
  /** Optional World Y at end of scene (for sloped trails or stair climbs) */
  endY?: number;
  scale?: number;
  /** Optional ending scale for perspective depth travel (e.g. walking/climbing away into fog) */
  endScale?: number;
  /** Cinematic shot framing: full-body, waist-up medium shot, or chest-up closeup (auto-hides floating ground shadow) */
  framing?: ActorFraming;
  /** Override soft ground contact shadow visibility (auto-hidden for medium/closeup, cropped feet, or floating spirits) */
  groundShadow?: boolean;
  flipX?: boolean;
  action: ActorAction;
  speed?: number;
  lantern?: boolean;
  flashlight?: boolean;
  noPack?: boolean;
  opacity?: number;
  depth?: "near" | "mid" | "far";
  enterAtSec?: number;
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

export interface SceneOverlayText {
  /** Subtle archival location tag (e.g. "STASIUN LAMA · PERON 4") */
  locationChyron?: string;
  /** Diegetic clock stamp (e.g. "02:14 WIB") */
  timestamp?: string;
  /** Bold kinetic 1-2 line hook headline flashed in the opening or twist beat */
  hookText?: string;
}

export interface SceneSpec {
  id: string;
  durationSec: number;
  /** Shot distance & purpose from the 16-Shot Catalog (checked by audit-visuals.mjs) */
  shotType?: ShotType;
  /** Explicit camera angle for anti-repetition auditing */
  cameraAngle?: CameraAngle;
  /** Identifier for your custom pure-SVG environment layer (or "hybrid-only") */
  environment: string;
  /** Mood palette key (one of 12 MoodPaletteIds or a custom key in your palette map) */
  mood: string;
  /** Optional visual style pack override for this scene (e.g. flashback in "sepia-archive") */
  stylePack?: StylePackId;
  camera: CameraPlan;
  /**
   * Hybrid Cinema 2D illustration path inside public/
   * (e.g. "scenes/ep01/05_corridor_lowangle.png"). Animated with 2.5D eased motion + VFX.
   */
  backdropImage?: string;
  /**
   * Optional 3-6s motion-video clip inside public/ (e.g. AI image-to-video hook/climax MP4).
   * When supplied, renders via Remotion <OffthreadVideo> muted behind silhouettes & VFX.
   */
  backdropVideo?: string;
  /** Optional extra-far parallax sky/horizon image or mid-layer transparent cutout */
  midLayerImage?: string;
  /** Color-grade wash strength over backdrop (0 = raw art, 0.22-0.42 = unified mood) */
  backdropTintOpacity?: number;
  /** Focal X point (0..1920) prioritized when cropping 9:16 vertical */
  focusX?: number;
  /** Near-plane silhouette occlusion frame for strong 2.5D depth */
  foreground?: ForegroundFrameKind;
  /** Animated 2D silhouette actors layered on top of the scene */
  actors?: ActorPlacement[];
  mistDensity?: number;
  rainIntensity?: number;
  /** Animated condensation streaks sliding down glass overlay */
  rainOnGlass?: boolean;
  /** Floating particle layer kind */
  particles?: ParticleKind;
  lampFlicker?: number;
  /** Animated pendulum bulb hanging from the top of the frame */
  swingingLamp?: boolean;
  /** Diagonal volumetric god-rays filtering from top corner */
  godRaysIntensity?: number;
  flashlightSweep?: boolean;
  lightningIntensity?: number;
  /** Subtle pulsing crimson/dark vignette during high suspense */
  heartbeatIntensity?: number;
  /** Chromatic aberration + horizontal slice glitch burst at this timestamp (seconds) */
  glitchAtSec?: number;
  /** Dramatic power/lamp shutoff timestamp (seconds from scene start) */
  lightsOutAtSec?: number;
  /** Animated scene entry transition (wired directly inside HybridCinemaStage v2.0) */
  transitionType?: SceneTransitionType;
  /** Optional location chyron, clock timestamp, or kinetic hook headline */
  overlay?: SceneOverlayText;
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
  /** Default visual style pack for the episode (overridable per scene) */
  stylePack?: StylePackId;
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
