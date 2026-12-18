import React from "react";
import { ActorAction, ActorPlacement } from "./types";

const INK_FRONT = "#050908";
const INK_BACK = "#1c2c26"; // Misty deep pine-slate for back limbs & cloth depth separation
const INK_SHADE = "#0e1714"; // Subtle mid-shadow for layered folds & shrouded edges

interface RigRenderProps {
  actor: ActorPlacement;
  timeSec: number;
  progress: number;
  lightsOutFactor?: number;
}

/**
 * Articulated 2D cut-out silhouette rigs for DODIT Film Skills v2.0.1
 * (10 articulated actor types, 18 actions).
 *
 * Canonical scale=1.0 heights (origin (0, 0) at ground baseline beneath feet):
 * - Human adults: ~262–288 px (~160–175 cm)
 * - dancer-spirit: ~296 px (incl. konde & cunduk mentul)
 * - entity-tall: ~420 px (~255 cm towering shrouded apparition)
 * - window-figure: upper-body peering bust (-212..+20 px)
 *
 * Pairs directly with ForegroundFrames v2.0.1 doors (740 px tall, y: 275..1015):
 * - Character right in doorway: scale 1.85–2.05 (~70–79% of door height)
 * - Character slightly inside room: scale 1.50–1.75 (~58–67% of door height)
 * - Towering entity-tall in doorway: scale 1.45–1.60 (nearly grazes top lintel)
 */
export const SilhouetteActor: React.FC<RigRenderProps> = ({
  actor,
  timeSec,
  progress,
  lightsOutFactor = 1,
}) => {
  if (actor.enterAtSec !== undefined && timeSec < actor.enterAtSec) {
    return null;
  }

  const moveT =
    actor.enterAtSec !== undefined
      ? Math.max(0, (timeSec - actor.enterAtSec) / Math.max(0.5, 6))
      : progress;
  const clampedT = Math.min(1, Math.max(0, moveT));

  const curX =
    actor.endX !== undefined ? actor.x + (actor.endX - actor.x) * clampedT : actor.x;
  const curY =
    actor.endY !== undefined ? actor.y + (actor.endY - actor.y) * clampedT : actor.y;
  const baseScale = actor.scale ?? 1;
  const curScale =
    actor.endScale !== undefined
      ? baseScale + (actor.endScale - baseScale) * clampedT
      : baseScale;
  const dir = actor.flipX ? -1 : 1;
  const filter =
    actor.depth === "far"
      ? "url(#v2-far-blur)"
      : actor.depth === "mid"
      ? "url(#v2-mid-blur)"
      : undefined;

  // Auto-hide ground shadow for waist-up/chest-up medium/closeup framing, cropped feet, or floating spirits
  const isCroppedFraming =
    actor.framing === "medium" || actor.framing === "closeup" || curY > 1065;
  const defaultShadow =
    actor.type !== "window-figure" &&
    actor.type !== "entity-tall" &&
    !isCroppedFraming;
  const showGroundShadow = actor.groundShadow ?? defaultShadow;
  const shadowOpacity = actor.type === "dancer-spirit" ? 0.3 : 0.44;

  return (
    <g
      transform={`translate(${curX.toFixed(1)}, ${curY.toFixed(1)}) scale(${(
        curScale * dir
      ).toFixed(3)}, ${curScale.toFixed(3)})`}
      opacity={actor.opacity ?? 1}
      filter={filter}
    >
      {showGroundShadow && (
        <ellipse
          cx={0}
          cy={4}
          rx={38}
          ry={6.5}
          fill={`rgba(4, 6, 5, ${shadowOpacity})`}
          filter="url(#v2-soft-shadow)"
        />
      )}

      {actor.type === "elder" && (
        <ElderRig
          action={actor.action}
          timeSec={timeSec}
          speed={actor.speed ?? 1}
          lantern={actor.lantern ?? true}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {(actor.type === "protagonist" ||
        actor.type === "companion" ||
        actor.type === "young-guard") && (
        <HikerRig
          variant={actor.type}
          action={actor.action}
          timeSec={timeSec}
          speed={actor.speed ?? 1}
          flashlight={actor.flashlight}
          lantern={actor.lantern}
          noPack={actor.noPack}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {actor.type === "entity-tall" && (
        <SamarantuRig
          action={actor.action}
          timeSec={timeSec}
          speed={actor.speed ?? 1}
          progress={progress}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {actor.type === "gatekeeper" && (
        <PakTarnoRig
          action={actor.action}
          timeSec={timeSec}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {actor.type === "dancer-spirit" && (
        <PenariLenggerRig
          action={actor.action}
          timeSec={timeSec}
          progress={progress}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {actor.type === "caretaker" && (
        <PakSlametRig
          action={actor.action}
          timeSec={timeSec}
          lightsOutFactor={lightsOutFactor}
        />
      )}
      {actor.type === "shopkeeper" && (
        <IbuWarungRig action={actor.action} timeSec={timeSec} />
      )}
      {actor.type === "window-figure" && (
        <SosokJendelaRig
          action={actor.action}
          timeSec={timeSec}
          progress={progress}
          lightsOutFactor={lightsOutFactor}
        />
      )}
    </g>
  );
};

/* ============================================================================
 * SHARED REALISTIC ADULT PROFILE SILHOUETTE (facing +X, origin at neck base)
 * ============================================================================ */
const AdultProfileHead: React.FC<{
  kind: "young-male" | "elder" | "mature" | "mustache";
}> = ({ kind }) => {
  // Refined cranium, subtle brow ridge, straight nose bridge, lips, firm chin & nape
  if (kind === "elder") {
    return (
      <g fill={INK_FRONT}>
        <path d="M -8 6 C -9 -6, -7 -15, -5 -20 L 7 -18 C 8 -10, 8 0, 7 7 Z" />
        <path d="M -16 -30 C -18 -44, -7 -53, 6 -51 C 15 -50, 19 -42, 18 -35 L 23 -27 C 24 -25, 22 -23, 19 -23 C 20 -20, 19 -18, 17 -17 C 18 -14, 16 -10, 11 -10 C 5 -10, -4 -11, -11 -16 C -15 -20, -16 -25, -16 -30 Z" />
      </g>
    );
  }
  if (kind === "mustache") {
    return (
      <g fill={INK_FRONT}>
        <path d="M -7 7 C -8 -5, -6 -14, -4 -20 L 8 -18 C 9 -10, 8 0, 7 7 Z" />
        <path d="M -16 -31 C -18 -45, -7 -54, 7 -52 C 16 -51, 20 -43, 19 -36 L 23 -28 C 24 -26, 22 -24, 19 -24 C 23 -22, 22 -19, 18 -18 C 19 -15, 16 -11, 11 -10 C 4 -10, -5 -11, -12 -16 C -15 -20, -16 -25, -16 -31 Z" />
      </g>
    );
  }
  return (
    <g fill={INK_FRONT}>
      <path d="M -6.5 7 C -7.5 -5, -6 -14, -4 -20 L 7.5 -18 C 8.5 -10, 8 0, 6.5 7 Z" />
      <path
        d={
          kind === "mature"
            ? "M -16 -31 C -18 -45, -7 -54, 7 -52 C 16 -51, 20 -43, 19 -36 L 23 -28 C 24 -26, 22 -24, 19 -24 C 20 -21, 19 -19, 17 -18 C 18 -14, 16 -10, 11 -10 C 4 -10, -5 -11, -12 -16 C -15 -20, -16 -25, -16 -31 Z"
            : "M -15 -31 C -17 -46, -6 -55, 7 -53 C 16 -52, 20 -43, 19 -36 L 23 -28 C 24 -26, 22 -24, 19 -24 C 20 -21, 19 -19, 17 -18 C 18 -14, 15 -10, 10 -10 C 3 -10, -5 -11, -11 -17 C -14 -20, -15 -25, -15 -31 Z"
        }
      />
    </g>
  );
};

/* ============================================================================
 * BIOMECHANICAL 2D GAIT SOLVER + OPTICAL HANDHELD FLASHLIGHT (v2.1.0)
 * ============================================================================ */
function evalGaitLeg(phase: number, isRun: boolean) {
  // SVG +Y is down, +X is right:
  // rotate(-deg) swings thigh FORWARD (+X); rotate(+deg) swings thigh BACKWARD (-X).
  // Positive knee rotation bends shin BACKWARD (natural human knee flexion).
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const hipAmp = isRun ? 32 : 20;
  const hipBias = isRun ? -6 : -3;
  const hip = hipBias - s * hipAmp;
  const swingFlex = Math.pow(Math.max(0, c), 1.3) * (isRun ? 64 : 44);
  const stanceFlex = Math.pow(Math.max(0, -c), 1.6) * (isRun ? 16 : 11);
  const knee = (isRun ? 12 : 9) + swingFlex + stanceFlex;
  // Natural heel-strike toe lift & push-off plantarflexion
  const ankle = -hip * 0.38 - knee * 0.42 + (s < -0.15 ? (-s - 0.15) * 16 : 0);
  return { hip, knee, ankle };
}

const HandheldFlashlightProp: React.FC<{
  timeSec: number;
  lightsOutFactor: number;
  beamLength?: number;
}> = ({ timeSec, lightsOutFactor, beamLength = 420 }) => {
  const pulse = 0.94 + Math.sin(timeSec * 12.7) * 0.03 + Math.sin(timeSec * 4.9) * 0.03;
  return (
    <g>
      {/* Sleek tactical flashlight silhouette barrel + flared head */}
      <rect x={-5} y={-3.6} width={18} height={7.2} rx={2} fill="#0c100f" />
      <path d="M 11 -3.8 L 21 -5.6 L 22.5 -5.6 L 22.5 5.6 L 21 5.6 L 11 3.8 Z" fill="#161d1b" />
      {lightsOutFactor > 0.2 && (
        <g style={{ mixBlendMode: "screen" }} opacity={pulse * lightsOutFactor}>
          {/* Wide atmospheric outer mist scatter cone */}
          <polygon
            points={`22,-5 ${beamLength},${(-beamLength * 0.36).toFixed(0)} ${beamLength},${(beamLength * 0.38).toFixed(0)} 22,5`}
            fill="url(#flashlight-beam-grad)"
            filter="url(#v2-beam-blur)"
            opacity={0.78}
          />
          {/* Crisp bright inner LED beam core */}
          <polygon
            points={`22,-3 ${(beamLength * 0.82).toFixed(0)},${(-beamLength * 0.14).toFixed(0)} ${(beamLength * 0.82).toFixed(0)},${(beamLength * 0.15).toFixed(0)} 22,3`}
            fill="url(#v2-torch-core-grad)"
            filter="url(#v2-beam-soft)"
            opacity={0.9}
          />
          {/* Glowing emitter lens & optical flare halo right at the bezel */}
          <circle cx={23} cy={0} r={26} fill="url(#v2-torch-lens-glow)" opacity={0.85} />
          <ellipse cx={22.5} cy={0} rx={2.4} ry={4.6} fill="#ffffff" opacity={0.96} />
        </g>
      )}
    </g>
  );
};

/* ============================================================================
 * REAR 3/4 PERSPECTIVE WALK / CLIMB-AWAY RIG (v2.1.0)
 * Eliminates awkward sideways scissor-walking across stairs or receding roads!
 * ============================================================================ */
const BackPerspectiveHiker: React.FC<{
  variant: "protagonist" | "companion" | "young-guard";
  isClimb: boolean;
  timeSec: number;
  speed: number;
  flashlight?: boolean;
  lantern?: boolean;
  noPack?: boolean;
  lightsOutFactor: number;
}> = ({ variant, isClimb, timeSec, speed, flashlight, lantern, noPack, lightsOutFactor }) => {
  const freq = (isClimb ? 3.8 : 4.2) * speed;
  const phase = timeSec * freq;
  const leftLift = Math.max(0, Math.sin(phase)) * (isClimb ? 22 : 12);
  const rightLift = Math.max(0, -Math.sin(phase)) * (isClimb ? 22 : 12);
  const bodyBob = -Math.abs(Math.sin(phase)) * (isClimb ? 7 : 4);
  const hipSway = Math.sin(phase) * (isClimb ? 3.2 : 2.4);
  const shoulderRoll = Math.sin(phase) * (isClimb ? 2.6 : 1.8);
  const headGlance = Math.sin(timeSec * 0.85) * 3.2;
  const torchSweep = -102 + Math.sin(timeSec * 1.15) * 14;
  const showDaypack = !noPack && variant !== "young-guard";

  return (
    <g transform={`translate(${hipSway.toFixed(1)}, ${bodyBob.toFixed(1)})`}>
      {/* FORWARD-CASTING FLASHLIGHT BEAM (projects UP along the stairs/path ahead!) */}
      {flashlight && lightsOutFactor > 0.2 && (
        <g
          transform={`translate(34, -172) rotate(${torchSweep.toFixed(1)})`}
          style={{ mixBlendMode: "screen" }}
          opacity={0.92 * lightsOutFactor}
        >
          <polygon
            points="0,-5 380,-128 380,134 0,5"
            fill="url(#flashlight-beam-grad)"
            filter="url(#v2-beam-blur)"
            opacity={0.78}
          />
          <polygon
            points="0,-3 300,-52 300,56 0,3"
            fill="url(#v2-torch-core-grad)"
            filter="url(#v2-beam-soft)"
            opacity={0.86}
          />
          <circle cx={4} cy={0} r={22} fill="url(#v2-torch-lens-glow)" opacity={0.82} />
        </g>
      )}

      {/* WARM LANTERN AMBIENT LIGHT SPILL ON STAIRS AHEAD */}
      {lantern && lightsOutFactor > 0.2 && (
        <g style={{ mixBlendMode: "screen" }} opacity={0.72 * lightsOutFactor}>
          <ellipse cx={-38} cy={-122} rx={92} ry={78} fill="url(#lantern-halo-grad)" />
        </g>
      )}

      {/* LEFT LEG (organic tapered trousers + alternating step lift) */}
      <g transform={`translate(-13, ${(-leftLift).toFixed(1)})`}>
        <path
          d="M -12 -126 C -14 -94, -13 -58, -10 -12 C -4 -9, 3 -9, 8 -12 C 11 -58, 12 -94, 10 -126 Z"
          fill={leftLift > 4 ? INK_SHADE : INK_FRONT}
        />
        <path d="M -11 -13 C -5 -10, 4 -10, 9 -13 L 10 -2 C 3 3, -6 3, -12 -2 Z" fill={INK_FRONT} />
      </g>

      {/* RIGHT LEG */}
      <g transform={`translate(13, ${(-rightLift).toFixed(1)})`}>
        <path
          d="M -10 -126 C -12 -94, -11 -58, -8 -12 C -3 -9, 4 -9, 10 -12 C 13 -58, 14 -94, 12 -126 Z"
          fill={rightLift > 4 ? INK_SHADE : INK_FRONT}
        />
        <path d="M -9 -13 C -4 -10, 5 -10, 11 -13 L 12 -2 C 6 3, -3 3, -10 -2 Z" fill={INK_FRONT} />
      </g>

      {/* REAR TORSO + SHOULDERS + ARMS + HEAD */}
      <g transform={`translate(0, -122) rotate(${shoulderRoll.toFixed(1)})`}>
        {/* Left arm (holds hanging lantern clear of body) */}
        <g transform={`translate(-27, -86) rotate(${(10 - Math.sin(phase) * (lantern ? 5 : 14)).toFixed(1)})`}>
          <path d="M -8 0 C -11 26, -10 54, -7 78 L 6 78 C 8 54, 9 26, 7 0 Z" fill={INK_FRONT} />
          {lantern && (
            <g transform={`translate(-4, 78) rotate(${(-10 + Math.sin(phase - 0.5) * 7).toFixed(1)})`}>
              <LanternProp timeSec={timeSec} lightsOutFactor={lightsOutFactor} />
            </g>
          )}
        </g>

        {/* Right arm (raised slightly if holding flashlight) */}
        <g
          transform={`translate(27, -86) rotate(${(flashlight ? -24 + Math.sin(timeSec * 1.15) * 4 : -10 + Math.sin(phase) * 14).toFixed(1)})`}
        >
          <path d="M -7 0 C -9 26, -8 54, -6 78 L 7 78 C 10 54, 11 26, 8 0 Z" fill={INK_FRONT} />
        </g>

        {/* Natural rear jacket torso (broad shoulders tapering neatly to waist) */}
        <path
          d="M -31 -88 C -20 -100, 20 -100, 31 -88 C 34 -62, 28 -26, 24 4 L -24 4 C -28 -26, -34 -62, -31 -88 Z"
          fill={INK_FRONT}
        />
        {/* Jacket collar */}
        <path d="M -13 -96 L -10 -108 L 10 -108 L 13 -96 Z" fill={INK_FRONT} />

        {/* Optional sleek small daypack (never giant mountain tent pole!) */}
        {showDaypack && (
          <path
            d="M -21 -86 C -25 -64, -24 -34, -18 -18 C -7 -14, 7 -14, 18 -18 C 24 -34, 25 -64, 21 -86 C 10 -92, -10 -92, -21 -86 Z"
            fill={INK_SHADE}
          />
        )}

        {/* Rear-3/4 head silhouette */}
        <g transform={`translate(${(headGlance * 0.4).toFixed(1)}, -104) rotate(${headGlance.toFixed(1)})`}>
          <path d="M -8 6 L -7 -16 L 7 -16 L 8 6 Z" fill={INK_FRONT} />
          <path
            d="M -17 -32 C -19 -48, -10 -59, 0 -59 C 11 -59, 19 -48, 17 -32 C 16 -20, 11 -12, 0 -11 C -11 -12, -16 -20, -17 -32 Z"
            fill={INK_FRONT}
          />
          {variant === "young-guard" && (
            <path d="M -17 -41 L -15 -59 C -5 -62, 5 -62, 15 -59 L 17 -41 Z" fill={INK_FRONT} />
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 1. HIKER / YOUNG CHARACTER RIG (protagonist, companion, young-guard)
 * ============================================================================ */
const HikerRig: React.FC<{
  variant: "protagonist" | "companion" | "young-guard";
  action: ActorAction;
  timeSec: number;
  speed: number;
  flashlight?: boolean;
  lantern?: boolean;
  noPack?: boolean;
  lightsOutFactor: number;
}> = ({ variant, action, timeSec, speed, flashlight, lantern, noPack, lightsOutFactor }) => {
  if (action === "walk-away" || action === "climb-away") {
    return (
      <BackPerspectiveHiker
        variant={variant}
        isClimb={action === "climb-away"}
        timeSec={timeSec}
        speed={speed}
        flashlight={flashlight}
        lantern={lantern}
        noPack={noPack}
        lightsOutFactor={lightsOutFactor}
      />
    );
  }

  const isRun = action === "run-panic";
  const isWalking = action === "walk" || isRun;
  const freq = isRun ? 9.2 * speed : 4.2 * speed;
  const phase = timeSec * freq;

  const bob = isWalking
    ? -Math.cos(phase * 2) * (isRun ? 7 : 3.6) + (isRun ? 4 : 2)
    : Math.sin(timeSec * 1.8) * 1.4;

  const isCrouching = action === "crouch-tent" || action === "point-wall";
  const frontGait = evalGaitLeg(phase, isRun);
  const backGait = evalGaitLeg(phase + Math.PI, isRun);

  const frontHip = isWalking
    ? frontGait.hip
    : isCrouching
    ? -52
    : action === "stagger"
    ? -14
    : -3;
  const frontKnee = isWalking ? frontGait.knee : isCrouching ? 92 : 6;
  const frontAnkle = isWalking ? frontGait.ankle : isCrouching ? -36 : 0;

  const backHip = isWalking
    ? backGait.hip
    : isCrouching
    ? -40
    : action === "stagger"
    ? 17
    : 5;
  const backKnee = isWalking ? backGait.knee : isCrouching ? 84 : 7;
  const backAnkle = isWalking ? backGait.ankle : isCrouching ? -38 : 0;

  const torsoLean =
    action === "run-panic"
      ? 18
      : action === "crouch-tent"
      ? 19
      : action === "point-wall"
      ? 12
      : action === "stagger"
      ? -9
      : isWalking
      ? 8.5 + Math.sin(phase * 2) * 1.2
      : action === "freeze"
      ? -3
      : 2;

  const headTilt =
    action === "freeze" || action === "point-wall"
      ? -10 + Math.sin(timeSec * 0.9) * 2
      : Math.sin(timeSec * 1.4) * 2;

  // Hold lantern/flashlight naturally forward when walking so prop NEVER collides with legs!
  const frontShoulder =
    action === "raise-lantern"
      ? -52 + Math.sin(timeSec * 2.0) * 3.5
      : flashlight
      ? -54 + Math.sin(timeSec * 1.85) * 4.5
      : lantern && isWalking
      ? -32 + Math.sin(phase) * 6
      : lantern
      ? -28 + Math.sin(timeSec * 1.6) * 2.5
      : action === "point-wall"
      ? -84 + Math.sin(timeSec * 2.6) * 3
      : action === "point-frame"
      ? -112 + Math.sin(timeSec * 1.4) * 2
      : action === "crouch-tent"
      ? -34
      : isRun
      ? -Math.sin(phase) * 38
      : isWalking
      ? -Math.sin(phase) * 18
      : 7;

  const frontElbow =
    action === "raise-lantern"
      ? -28
      : flashlight
      ? -24
      : lantern
      ? -34
      : action === "point-wall" || action === "point-frame"
      ? -14
      : action === "crouch-tent"
      ? -50
      : isRun
      ? -62
      : -18;

  const backShoulder = isRun
    ? Math.sin(phase) * 36
    : isWalking
    ? Math.sin(phase) * 16
    : -9;

  const hasCarrier = variant === "protagonist" && !noPack;
  const hasDaypack = variant === "companion" && !noPack;
  const crouchDrop = isCrouching ? 48 : 0;
  const lanternSwing = isWalking ? Math.sin(phase - 0.6) * 8 : Math.sin(timeSec * 1.7) * 3;

  const leanRad = (torsoLean * Math.PI) / 180;
  const farShoulderX = 2 + Math.sin(leanRad) * 86;
  const farShoulderY = -128 - Math.cos(leanRad) * 86;

  return (
    <g transform={`translate(0, ${(-bob + crouchDrop).toFixed(1)})`}>
      {/* 1. FAR ARM (anchored cleanly to leaned shoulder behind torso & legs) */}
      <g
        transform={`translate(${farShoulderX.toFixed(1)}, ${farShoulderY.toFixed(1)}) rotate(${(
          torsoLean + backShoulder
        ).toFixed(1)})`}
      >
        <path d="M -7.5 0 C -8.5 18, -7.5 34, -5.5 48 L 7.5 48 C 9 34, 8.5 18, 7 0 Z" fill={INK_BACK} />
        <g transform="translate(1, 46) rotate(-26)">
          <circle cx={0} cy={0} r={5.8} fill={INK_BACK} />
          <path d="M -5.5 0 L -4.5 42 L 5.5 42 L 6.5 0 Z" fill={INK_BACK} />
          <path d="M -4.5 41 C -5 48, 0 52, 6 50 C 9 49, 8 43, 5 41 Z" fill={INK_BACK} />
        </g>
      </g>

      {/* 2. FAR LEG (articulated hip -> rounded knee joint -> hinged foot) */}
      <g transform={`translate(-4, -132) rotate(${backHip.toFixed(1)})`}>
        <path d="M -10 0 C -12 24, -10 48, -7.5 66 L 9.5 66 C 11.5 46, 12 22, 9 0 Z" fill={INK_BACK} />
        <g transform={`translate(1, 64) rotate(${backKnee.toFixed(1)})`}>
          <circle cx={0} cy={0} r={8.2} fill={INK_BACK} />
          <path d="M -8 0 C -9 22, -7.5 46, -6 63 L 7 63 C 9 45, 9 20, 7 0 Z" fill={INK_BACK} />
          <g transform={`translate(0, 62) rotate(${backAnkle.toFixed(1)})`}>
            <path d="M -7 -3 L 19 -1 C 23 0, 23 6, 18 8 L -9 8 Z" fill={INK_BACK} />
          </g>
        </g>
      </g>

      {/* 3. FRONT LEG (rendered BEFORE torso & front arm so lantern/arm NEVER clips behind leg!) */}
      <g transform={`translate(4, -130) rotate(${frontHip.toFixed(1)})`}>
        <path d="M -11 0 C -12.5 25, -10.5 49, -8.5 66 L 10 66 C 12 47, 12.5 23, 10.5 0 Z" fill={INK_FRONT} />
        <g transform={`translate(1, 64) rotate(${frontKnee.toFixed(1)})`}>
          <circle cx={0} cy={0} r={8.8} fill={INK_FRONT} />
          <path d="M -8.8 0 C -9.8 22, -8 46, -7 64 L 8 64 C 9.5 45, 9.5 21, 8 0 Z" fill={INK_FRONT} />
          <g transform={`translate(0, 62) rotate(${frontAnkle.toFixed(1)})`}>
            <path d="M -8 -2 L 21 0 C 25 2, 24 8, 19 9 L -10 9 Z" fill={INK_FRONT} />
          </g>
        </g>
      </g>

      {/* 4. TORSO + PACK + HEAD + FRONT ARM (with optical flashlight / hanging lantern on top) */}
      <g transform={`translate(0, -128) rotate(${torsoLean.toFixed(1)})`}>
        {/* Hiking Carrier Backpack (only when !noPack) */}
        {hasCarrier && (
          <g transform="translate(-14, -110)">
            <ellipse cx={-20} cy={5} rx={15} ry={10} fill={INK_SHADE} />
            <path
              d="M -41 12 C -45 38, -44 84, -33 102 L -2 100 L 2 14 C -8 8, -31 8, -41 12 Z"
              fill="#09100e"
            />
            <path d="M -45 38 C -52 50, -50 72, -41 82 Z" fill={INK_BACK} opacity={0.6} />
            <line x1={-31} y1={-16} x2={-21} y2={20} stroke={INK_BACK} strokeWidth={2.8} strokeLinecap="round" />
          </g>
        )}

        {/* Daypack */}
        {hasDaypack && (
          <g>
            <path
              d="M -38 -92 C -45 -70, -43 -34, -29 -16 L -4 -18 L 0 -90 C -12 -98, -30 -98, -38 -92 Z"
              fill={INK_SHADE}
            />
            <path d="M -41 -68 C -46 -54, -45 -38, -37 -28 Z" fill={INK_BACK} opacity={0.5} />
          </g>
        )}

        {/* Tailored outdoor jacket torso with subtle waist taper & collar */}
        <path
          d="M -20 -96 C -25 -72, -22 -36, -18 -2 L -21 10 C -6 13, 10 13, 21 9 L 19 -4 C 22 -36, 25 -68, 17 -96 C 7 -104, -10 -104, -20 -96 Z"
          fill={INK_FRONT}
        />
        {/* Jacket standing collar */}
        <path d="M -14 -97 L -11 -107 L 10 -105 L 12 -95 Z" fill={INK_FRONT} />

        {/* Draped hoodie collar bulge for companion */}
        {variant === "companion" && (
          <path d="M -18 -96 C -29 -104, -26 -116, -11 -113 L 3 -101 Z" fill={INK_SHADE} />
        )}

        {/* HEAD */}
        <g transform={`translate(2, -104) rotate(${headTilt.toFixed(1)})`}>
          <AdultProfileHead kind="young-male" />
          {variant === "protagonist" && (
            <path
              d="M -15 -30 C -20 -42, -15 -54, -3 -57 C 0 -59, 6 -58, 10 -55 C 16 -56, 20 -52, 22 -47 C 16 -49, 12 -47, 8 -45 C 1 -46, -6 -43, -10 -37 C -12 -34, -13 -31, -15 -30 Z"
              fill={INK_FRONT}
            />
          )}
          {variant === "companion" && (
            <path
              d="M -16 -32 C -19 -46, -10 -57, 4 -57 C 13 -57, 19 -51, 21 -44 C 15 -47, 8 -47, 2 -45 C -6 -44, -12 -39, -16 -32 Z"
              fill={INK_FRONT}
            />
          )}
          {variant === "young-guard" && (
            <path d="M -17 -39 L -15 -58 C -4 -61, 10 -60, 19 -56 L 20 -39 C 8 -42, -7 -42, -17 -39 Z" fill={INK_FRONT} />
          )}
        </g>

        {/* FRONT ARM (with crisp optical LED flashlight or clear swinging lantern) */}
        <g transform={`translate(4, -86) rotate(${frontShoulder.toFixed(1)})`}>
          <path d="M -9 0 C -10 18, -8.5 36, -6.5 49 L 8 49 C 10 35, 10 17, 8 0 Z" fill={INK_FRONT} />
          <g transform={`translate(1, 47) rotate(${frontElbow.toFixed(1)})`}>
            <circle cx={0} cy={0} r={6.6} fill={INK_FRONT} />
            <path d="M -6.5 0 C -6.5 16, -5.5 31, -4.5 43 L 6 43 C 7 31, 7 15, 6 0 Z" fill={INK_FRONT} />
            {action === "point-wall" || action === "point-frame" ? (
              <path d="M -4.5 41 L 5.5 41 L 9.5 61 L 4.5 61 L 1 49 L -4.5 49 Z" fill={INK_FRONT} />
            ) : (
              <path d="M -4.5 41 C -5.5 48, -0.5 53, 7 51 C 12 49, 11 43, 5.5 41 Z" fill={INK_FRONT} />
            )}

            {/* Realistic Optical Handheld LED Flashlight (angled naturally forward-down onto path/stairs!) */}
            {flashlight && (
              <g transform="translate(6, 46) rotate(98)">
                <HandheldFlashlightProp timeSec={timeSec} lightsOutFactor={lightsOutFactor} />
              </g>
            )}

            {/* Handheld hanging lantern (always in front of legs, natural inertial swing) */}
            {lantern && (
              <g
                transform={`translate(8, 47) rotate(${(
                  -frontShoulder - frontElbow - torsoLean + lanternSwing
                ).toFixed(1)})`}
              >
                <LanternProp timeSec={timeSec} lightsOutFactor={lightsOutFactor} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 2. TRADITIONAL ELDER RIG (elder)
 *    Iket Banyumasan headcloth, draped sarung, gnarled wooden cane, lampu teplok
 * ============================================================================ */
const ElderRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  speed: number;
  lantern: boolean;
  lightsOutFactor: number;
}> = ({ action, timeSec, speed, lantern, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.5) * 1.6;
  const isWalking = action === "walk";
  const phase = timeSec * 2.8 * speed;
  const warnLift =
    action === "warn-cane"
      ? -44 + Math.sin(timeSec * 2.2) * 4.5
      : action === "raise-lantern"
      ? -58 + Math.sin(timeSec * 1.6) * 3.5
      : -18;

  const headNod =
    action === "warn-cane" ? 6 + Math.sin(timeSec * 1.7) * 3.5 : Math.sin(timeSec * 1.1) * 2;

  const backLegShift = isWalking ? Math.sin(phase) * 14 : 0;
  const frontLegShift = isWalking ? -Math.sin(phase) * 14 : 0;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Back foot */}
      <path
        d={`M ${-16 + backLegShift} -8 L ${10 + backLegShift} -6 L ${12 + backLegShift} 4 L ${-18 + backLegShift} 4 Z`}
        fill={INK_BACK}
      />

      {/* Draped Sarung — back fold panel */}
      <path
        d={`M -27 -118 C -33 -74, -35 -30, ${-33 + backLegShift * 0.4} -6 L ${24 + backLegShift * 0.3} -6 C 28 -36, 27 -80, 21 -118 Z`}
        fill={INK_BACK}
      />

      {/* Draped Sarung — main front silhouette */}
      <path
        d={`M -21 -120 C -25 -78, -24 -32, ${-19 + frontLegShift * 0.4} -5 L ${29 + frontLegShift * 0.3} -5 C 31 -38, 27 -82, 21 -120 Z`}
        fill={INK_FRONT}
      />

      {/* Front foot */}
      <path
        d={`M ${-4 + frontLegShift} -8 L ${24 + frontLegShift} -6 L ${26 + frontLegShift} 4 L ${-6 + frontLegShift} 4 Z`}
        fill={INK_FRONT}
      />

      {/* Far arm resting cleanly on upright gnarled wooden cane */}
      <g>
        <path
          d="M 10 -192 C 25 -170, 35 -144, 43 -120 L 32 -114 C 22 -138, 12 -162, 0 -184 Z"
          fill={INK_BACK}
        />
        <path
          d="M 38 -124 C 41 -82, 45 -38, 47 4"
          stroke="#1b140e"
          strokeWidth={5.5}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 30 -122 C 36 -134, 48 -134, 46 -120"
          stroke="#1b140e"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx={38} cy={-120} rx={6.5} ry={5} fill={INK_BACK} />
      </g>

      {/* Stooped elder upper torso */}
      <g transform="translate(0, -118) rotate(11)">
        <path
          d="M -23 -86 C -29 -58, -27 -24, -21 8 L 23 8 C 27 -26, 25 -62, 17 -88 C 6 -95, -13 -94, -23 -86 Z"
          fill={INK_FRONT}
        />

        {/* Head with authentic iket headcloth & rear tie knot */}
        <g transform={`translate(6, -90) rotate(${headNod.toFixed(1)})`}>
          <AdultProfileHead kind="elder" />
          <path
            d="M -22 -36 C -24 -52, -7 -60, 14 -55 C 21 -53, 22 -46, 19 -40 C 5 -43, -11 -40, -22 -36 Z"
            fill={INK_FRONT}
          />
          <path
            d="M -20 -38 C -33 -40, -35 -28, -25 -24 C -31 -18, -29 -10, -21 -16 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm holding oil lantern */}
        <g transform={`translate(-2, -76) rotate(${warnLift.toFixed(1)})`}>
          <path d="M -9 0 C -10 18, -8.5 34, -6.5 47 L 8.5 47 C 10 34, 10 16, 8 0 Z" fill={INK_FRONT} />
          <g transform="translate(2, 45) rotate(-32)">
            <path d="M -6.5 0 L -5 39 L 6.5 39 L 7.5 0 Z" fill={INK_FRONT} />
            <path
              d="M -4.5 37 L 6 37 L 15 43 C 18 45, 16 49, 11 48 L 4 45 L 0 50 C -5 49, -6.5 44, -4.5 37 Z"
              fill={INK_FRONT}
            />
            {lantern && (
              <g transform={`translate(10, 43) rotate(${(-warnLift + 21).toFixed(1)})`}>
                <LanternProp timeSec={timeSec} lightsOutFactor={lightsOutFactor} large />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. TOWERING SHROUDED APPARITION (entity-tall) — v2.0.1 Cinematic Redesign
 *    Hunched 2.6m draped shroud with frayed hem, deep hood/matted hair,
 *    subtle dim hood-shadow eye glints, and draped torn-sleeve gaunt hands.
 * ============================================================================ */
const GauntHand: React.FC<{ fill: string; flip?: boolean }> = ({ fill, flip = false }) => (
  <g transform={flip ? "scale(-1, 1)" : undefined}>
    {/* Narrow bony palm */}
    <path d="M -5 0 C -7 9, -7 18, -4 24 L 6 22 C 8 15, 7 7, 4 0 Z" fill={fill} />
    {/* Five asymmetric organically curved drooping fingers (no stiff garden rake) */}
    <path
      d="M -6 14 C -14 19, -18 27, -17 34 C -15 35, -12 31, -11 26 C -9 22, -6 19, -4 18 Z"
      fill={fill}
    />
    <path
      d="M -4 22 C -7 33, -10 44, -8 53 C -6 54, -4 48, -3 41 C -2 34, 0 28, 0 23 Z"
      fill={fill}
    />
    <path
      d="M -1 23 C -1 36, -3 49, 0 58 C 2.5 58, 3.5 51, 3.5 43 C 3.5 35, 3 28, 2.5 22 Z"
      fill={fill}
    />
    <path
      d="M 2 22 C 4 34, 4 46, 8 53 C 10 53, 10 46, 8.5 39 C 7 32, 6 26, 5 21 Z"
      fill={fill}
    />
    <path
      d="M 4.5 19 C 9 28, 12 37, 15 43 C 17 42, 16 36, 13.5 30 C 11 25, 8 21, 6 17 Z"
      fill={fill}
    />
  </g>
);

const SamarantuRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  speed: number;
  progress: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, speed, progress, lightsOutFactor }) => {
  const sway = Math.sin(timeSec * 1.05 * speed) * 2.8;
  const hoverY = Math.sin(timeSec * 1.25 * speed) * 4.5;
  const w1 = Math.sin(timeSec * 1.7) * 9;
  const w2 = Math.cos(timeSec * 1.35 + 0.9) * 11;
  const w3 = Math.sin(timeSec * 2.2 + 1.8) * 6;

  const bendAngle =
    action === "bend-down"
      ? 12 + Math.min(1, progress * 1.15) * 34
      : action === "loom"
      ? 10 + Math.sin(timeSec * 0.85) * 2.5
      : 7;

  const nearShoulderAngle =
    action === "bend-down"
      ? -28 - Math.min(1, progress * 1.2) * 32
      : -22 + Math.sin(timeSec * 1.1) * 4;

  const farShoulderAngle =
    action === "bend-down"
      ? -8 - Math.min(1, progress * 1.1) * 18
      : 16 - Math.sin(timeSec * 0.95) * 3.5;

  const eyeGlow = (0.2 + 0.12 * Math.sin(timeSec * 2.4)) * lightsOutFactor;

  return (
    <g transform={`translate(0, ${hoverY.toFixed(1)})`}>
      {/* Soft misty shadow trail beneath the hovering ragged hem */}
      <g filter="url(#v2-mist-blur)" opacity={0.58}>
        <ellipse cx={w1 * 0.35} cy={4} rx={78} ry={28} fill={INK_FRONT} />
      </g>

      {/* Subtle layered tattered outer shroud veil (asymmetrical sweeping drape) */}
      <path
        d={`M -54 -286
            C -72 -205, ${-88 + w2 * 0.5} -106, ${-84 + w1} 12
            C -62 2, -48 16, ${-30 + w3} 4
            C -12 18, 10 -4, ${30 - w3} 14
            C 50 4, 66 10, ${78 + w2} -2
            C ${80 + w1 * 0.5} -112, 68 -208, 50 -286 Z`}
        fill={INK_BACK}
        opacity={0.44}
      />

      {/* Main heavy full-length frayed cloak (organic asymmetrical trailing hem, not neat teeth) */}
      <path
        d={`M -48 -278
            C -60 -202, ${-70 + w1 * 0.4} -110, ${-72 + w1 * 0.8} 10
            C -54 -6, -42 12, ${-24 + w2 * 0.5} 6
            C -8 -2, 6 14, ${22 + w3 * 0.5} 8
            C 38 2, 52 -10, ${66 + w2 * 0.7} 4
            C ${68 + w2 * 0.4} -114, 58 -204, 46 -278 Z`}
        fill={INK_FRONT}
      />

      {/* Hunched upper torso, tattered cowl mantle, hooded head & draped sleeves */}
      <g transform={`translate(0, -214) rotate(${(bendAngle + sway).toFixed(1)})`}>
        {/* Far draped torn sleeve + bent gaunt forearm */}
        <g transform={`translate(-46, -98) rotate(${farShoulderAngle.toFixed(1)})`}>
          {/* Hanging wide tattered sleeve */}
          <path
            d={`M -16 -6 C -30 34, ${-36 + w2 * 0.4} 84, ${-28 + w1 * 0.5} 138
                L ${-12 + w3} 112 L ${2 + w1 * 0.3} 130 C 12 88, 16 38, 14 -6 Z`}
            fill={INK_BACK}
          />
          {/* Gaunt bony forearm & hand emerging from torn sleeve */}
          <g transform={`translate(-4, 108) rotate(${(12 + Math.sin(timeSec * 1.2) * 3).toFixed(1)})`}>
            <path d="M -6.5 0 C -8 28, -6.5 58, -4.5 82 L 4.5 82 C 6.5 56, 7 28, 6 0 Z" fill={INK_BACK} />
            <g transform="translate(0, 78) rotate(8)">
              <GauntHand fill={INK_BACK} flip />
            </g>
          </g>
        </g>

        {/* Broad gaunt hunched spine & draped upper cloak */}
        <path
          d="M -62 -94 C -68 -52, -54 12, -46 64 L 46 64 C 54 12, 66 -54, 58 -96 C 38 -124, -4 -138, -32 -130 C -50 -124, -60 -110, -62 -94 Z"
          fill={INK_FRONT}
        />

        {/* Subtle asymmetrical torn shoulder mantle / cowl overlay */}
        <path
          d={`M -72 -84 C -58 -122, -16 -144, 20 -136 C 48 -130, 66 -108, 70 -78
              C 54 -62, 40 -74, 28 -48 C 12 -64, -4 -44, -18 -64 C -36 -46, -54 -64, -72 -84 Z`}
          fill={INK_FRONT}
        />
        <path
          d={`M -66 -88 C -46 -116, -8 -132, 22 -124 C 42 -118, 56 -102, 62 -82
              C 44 -88, 22 -84, 0 -86 C -26 -88, -48 -80, -66 -88 Z`}
          fill={INK_SHADE}
          opacity={0.75}
        />

        {/* Deep shrouded hooded head with cascading matted wet hair (no conehead spikes!) */}
        <g transform={`translate(10, -132) rotate(${(12 + Math.sin(timeSec * 0.9) * 3.5).toFixed(1)})`}>
          {/* Heavy slumped hood & draped cowl */}
          <path
            d={`M -30 22 C -38 -8, -42 -42, -26 -62
                C -14 -76, 12 -78, 24 -64
                C 34 -52, 34 -32, 28 -14
                C 24 -2, 22 10, 26 24
                C 10 18, -12 18, -30 22 Z`}
            fill={INK_FRONT}
          />
          {/* Rear frayed hood fold trailing down hunched back */}
          <path
            d={`M -28 -52 C -46 -32, ${-50 + w2 * 0.3} 4, ${-40 + w1 * 0.4} 38 L -22 16 Z`}
            fill={INK_SHADE}
          />
          {/* Deep shadowed hollow beneath hood rim */}
          <path
            d="M -10 -46 C 0 -54, 16 -52, 22 -38 C 25 -26, 20 -12, 10 -8 C -2 -8, -12 -18, -13 -32 C -13 -38, -12 -42, -10 -46 Z"
            fill="#020303"
          />
          {/* Subtle dim narrowed eerie eye slits deep inside hood shadow */}
          <g opacity={eyeGlow} filter="url(#v2-mid-blur)">
            <ellipse cx={3.5} cy={-33} rx={2.6} ry={0.75} fill="#c4d9d0" />
            <ellipse cx={12.5} cy={-32.5} rx={2.5} ry={0.75} fill="#c4d9d0" />
          </g>
          {/* Irregular wispy tangled hair strands hanging past hood brow */}
          <path
            d={`M -14 -48 C -20 -26, ${-22 + w3 * 0.4} -4, ${-18 + w1 * 0.4} 24
                M -4 -52 C -8 -30, -10 -12, ${-7 + w3 * 0.3} 14
                M 16 -52 C 24 -32, ${26 - w3 * 0.4} -8, ${22 + w2 * 0.3} 20
                M 22 -44 C 31 -22, ${33 + w1 * 0.3} 2, ${28 + w2 * 0.4} 32`}
            stroke={INK_FRONT}
            strokeWidth={2.6}
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Near draped torn sleeve + elongated bent gaunt arm angled slightly forward */}
        <g transform={`translate(42, -96) rotate(${nearShoulderAngle.toFixed(1)})`}>
          <path
            d={`M -14 -6 C -14 38, -6 88, ${4 + w1 * 0.3} 130
                L ${18 - w3} 108 L ${32 + w2 * 0.4} 134
                C ${38 + w1 * 0.4} 84, 30 34, 16 -6 Z`}
            fill={INK_FRONT}
          />
          <g transform={`translate(12, 108) rotate(${(-18 + Math.sin(timeSec * 1.15) * 3).toFixed(1)})`}>
            <path d="M -6.5 0 C -7 30, -6 60, -4.5 88 L 5 88 C 6.5 60, 7.5 30, 6.5 0 Z" fill={INK_FRONT} />
            <g transform="translate(0, 84) rotate(-8)">
              <GauntHand fill={INK_FRONT} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. HANGING OIL LANTERN / LAMPU TEPLOK PROP
 * ============================================================================ */
export const LanternProp: React.FC<{
  timeSec: number;
  lightsOutFactor?: number;
  large?: boolean;
}> = ({ timeSec, lightsOutFactor = 1, large = false }) => {
  const swing = Math.sin(timeSec * 2.6) * 4.5;
  const pulse = 1 + Math.sin(timeSec * 11.3) * 0.08 + Math.cos(timeSec * 6.7) * 0.06;
  const s = large ? 1.25 : 0.95;

  return (
    <g transform={`rotate(${swing.toFixed(1)}) scale(${s})`}>
      {lightsOutFactor > 0.2 && (
        <g opacity={0.9 * lightsOutFactor}>
          <circle cx={0} cy={24} r={92 * pulse} fill="url(#lantern-halo-grad)" />
        </g>
      )}
      <path d="M -8 10 C -8 -2, 8 -2, 8 10" stroke="#181009" strokeWidth={2.2} fill="none" />
      <path d="M -11 10 L 11 10 L 8 15 L -8 15 Z" fill={INK_FRONT} />
      <path
        d="M -8 15 C -11 21, -11 29, -7 33 L 7 33 C 11 29, 11 21, 8 15 Z"
        fill="rgba(255, 212, 128, 0.78)"
        opacity={lightsOutFactor}
      />
      {lightsOutFactor > 0.2 && (
        <ellipse cx={0} cy={25} rx={3.2 * pulse} ry={5.5 * pulse} fill="#fff4d2" />
      )}
      <path d="M -9 33 L 9 33 L 12 40 L -12 40 Z" fill={INK_FRONT} />
    </g>
  );
};

/* ============================================================================
 * 5. ORNATE JAVANESE GUNUNGAN / KAYON SILHOUETTE
 * ============================================================================ */
export const GununganSilhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  glowColor?: string;
}> = ({ x, y, scale = 1, opacity = 1, glowColor = "#f0cb88" }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
    <path
      d="M 0 -375
         C 10 -330, 26 -298, 44 -268
         C 34 -260, 50 -238, 72 -214
         C 58 -204, 80 -178, 104 -152
         C 88 -140, 114 -110, 138 -80
         C 120 -66, 144 -34, 158 -2
         C 134 16, 142 46, 124 78
         L 136 104 L -136 104 L -124 78
         C -142 46, -134 16, -158 -2
         C -144 -34, -120 -66, -138 -80
         C -114 -110, -88 -140, -104 -152
         C -80 -178, -58 -204, -72 -214
         C -50 -238, -34 -260, -44 -268
         C -26 -298, -10 -330, 0 -375 Z"
      fill={INK_FRONT}
    />
    <rect x={-10} y={102} width={20} height={72} rx={3} fill={INK_FRONT} />
    <g fill={glowColor} opacity={0.34}>
      <path d="M -64 88 L -64 36 L -46 22 L -32 10 L 0 -4 L 32 10 L 46 22 L 64 36 L 64 88 L 48 88 L 48 42 L 24 26 L 0 18 L -24 26 L -48 42 L -48 88 Z" />
      <path d="M -14 88 L -14 48 C -14 36, 14 36, 14 48 L 14 88 Z" />
      <path d="M -6 -22 C -42 -36, -86 -26, -108 -52 C -84 -58, -54 -56, -24 -46 Z M 6 -22 C 42 -36, 86 -26, 108 -52 C 84 -58, 54 -56, 24 -46 Z" />
      <path d="M -6 -76 C -48 -88, -86 -82, -102 -106 C -76 -112, -46 -108, -18 -96 Z M 6 -76 C 48 -88, 86 -82, 102 -106 C 76 -112, 46 -108, 18 -96 Z" />
      <path d="M -5 -128 C -38 -140, -68 -138, -78 -158 C -56 -162, -34 -156, -14 -144 Z M 5 -128 C 38 -140, 68 -138, 78 -158 C 56 -162, 34 -156, 14 -144 Z" />
      <path d="M -4 -178 C -26 -190, -46 -192, -52 -208 C -36 -210, -22 -202, -10 -192 Z M 4 -178 C 26 -190, 46 -192, 52 -208 C 36 -210, 22 -202, 10 -192 Z" />
      <path d="M 0 -292 L 7 -268 L 0 -244 L -7 -268 Z" />
      <path d="M 0 -232 L 9 -208 L 0 -184 L -9 -208 Z" />
      <path d="M 0 -170 L 10 -142 L 0 -114 L -10 -142 Z" />
    </g>
  </g>
);

/* ============================================================================
 * 6. GATEKEEPER RIG (gatekeeper) — Night Watchman with Kopiah & Kretek Ember
 * ============================================================================ */
const PakTarnoRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.4) * 1.5;
  const puffCycle = 0.5 + 0.5 * Math.sin(timeSec * 1.35);
  const armAngle =
    action === "smoke-kretek"
      ? -70 - puffCycle * 20
      : action === "warn-cane"
      ? -60 + Math.sin(timeSec * 2.0) * 4.5
      : -22;
  const emberBright = 0.55 + puffCycle * 0.45;
  const smokeRise = (timeSec * 26) % 88;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Back leg — softly draped relaxed trouser contour */}
      <path d="M -18 -124 C -22 -88, -19 -46, -15 -6 L 2 -6 C 5 -44, 7 -86, 6 -124 Z" fill={INK_BACK} />
      <path d="M -17 -8 L 11 -6 C 14 -5, 14 2, 10 4 L -19 4 Z" fill={INK_BACK} />

      {/* Front leg — softly draped relaxed trouser contour */}
      <path d="M -5 -126 C -8 -88, -6 -48, -2 -6 L 17 -6 C 20 -46, 22 -88, 19 -126 Z" fill={INK_FRONT} />
      <path d="M -4 -8 L 24 -6 C 27 -5, 27 2, 22 4 L -6 4 Z" fill={INK_FRONT} />

      {/* Far arm resting naturally by hip */}
      <path
        d="M -17 -198 C -29 -168, -28 -134, -21 -106 L -9 -108 C -15 -134, -14 -162, -6 -192 Z"
        fill={INK_BACK}
      />

      {/* Slightly hunched jacket torso */}
      <g transform="translate(0, -122) rotate(6)">
        <path
          d="M -23 -90 C -28 -60, -26 -24, -22 8 C -6 12, 10 12, 23 8 C 26 -26, 25 -62, 17 -90 C 7 -98, -13 -98, -23 -90 Z"
          fill={INK_FRONT}
        />
        {/* Jacket collar lapel */}
        <path d="M -16 -92 L -25 -78 L -9 -76 Z" fill={INK_FRONT} />

        {/* Head wearing classic worn kopiah / peci */}
        <g transform={`translate(4, -94) rotate(${(Math.sin(timeSec * 1.1) * 2.2 + 3).toFixed(1)})`}>
          <AdultProfileHead kind="mature" />
          <path
            d="M -19 -38 L -17 -58 C -5 -62, 11 -61, 21 -56 L 21 -38 C 9 -41, -7 -41, -19 -38 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm holding kretek cigarette with glowing ember */}
        <g transform={`translate(2, -78) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -8.5 0 C -9.5 18, -8.5 34, -6.5 46 L 7.5 46 C 9.5 34, 9.5 16, 7.5 0 Z" fill={INK_FRONT} />
          <g transform="translate(2, 44) rotate(-38)">
            <path d="M -6 0 L -5 38 L 5.5 38 L 6.5 0 Z" fill={INK_FRONT} />
            <path d="M -5 37 C -5 43, 0 46, 6 44 C 10 43, 9 38, 5 37 Z" fill={INK_FRONT} />
            <line x1={6} y1={40} x2={27} y2={35} stroke="#2a221c" strokeWidth={3} strokeLinecap="round" />
            <circle
              cx={28}
              cy={35}
              r={25 * emberBright}
              fill="url(#kretek-ember-grad)"
              opacity={0.78 * lightsOutFactor}
            />
            <circle cx={28} cy={35} r={3} fill="#ffae60" opacity={emberBright * lightsOutFactor} />
            <path
              d={`M 28 31 Q ${23 + Math.sin(timeSec * 2.2) * 8} ${12 - smokeRise * 0.35} ${31 + Math.cos(timeSec * 1.8) * 10} ${-16 - smokeRise * 0.55}`}
              stroke="rgba(210, 226, 214, 0.32)"
              strokeWidth={2.8}
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 7. DANCER SPIRIT RIG (dancer-spirit) — v2.0.1 Cinematic Redesign
 *    Graceful classical Javanese dancer in fitted kebaya & draped jarik skirt,
 *    sculpted konde + cunduk mentul hairpins, flowing S-curve selendang sash,
 *    articulated ngithing hands, and eerie hair-veiled shadowed face (NO white
 *    No-Face oval bean, NO stiff penguin flippers!).
 * ============================================================================ */
const DancerHand: React.FC<{ fill: string; flip?: boolean }> = ({ fill, flip = false }) => (
  <g transform={flip ? "scale(-1, 1)" : undefined}>
    {/* Delicate flexed ngithing hand silhouette */}
    <path
      d="M -3 0 C -5 -6, -4 -12, 1 -15 C 6 -18, 12 -15, 16 -10 C 13 -11, 9 -11, 7 -9 C 11 -8, 16 -5, 19 -1 C 15 -2, 11 -3, 8 -2 C 11 0, 14 3, 15 6 C 11 4, 7 3, 4 4 C 1 6, -2 4, -3 0 Z"
      fill={fill}
    />
  </g>
);

const PenariLenggerRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  progress: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, progress, lightsOutFactor }) => {
  const isWashing = action === "wash-face" || action === "crouch-tent";
  const isTurning = action === "turn-head";
  const isRising = action === "rise-dread";

  const riseT = isRising ? Math.min(1, progress * 1.15) : isTurning ? 0.85 : 1;
  const crouchY = isWashing ? 56 : isRising ? 38 * (1 - riseT) : 0;
  const sway = Math.sin(timeSec * 1.15) * 2.2;
  const s1 = Math.sin(timeSec * 1.8) * 14;
  const s2 = Math.cos(timeSec * 1.45 + 0.8) * 16;
  const s3 = Math.sin(timeSec * 2.3 + 1.4) * 9;
  const washMotion = isWashing ? Math.sin(timeSec * 2.8) * 8 : 0;
  const faceReveal = isWashing
    ? 0.1
    : isTurning
    ? Math.min(1, Math.max(0.2, (progress - 0.1) / 0.55))
    : 0.92;

  return (
    <g transform={`translate(0, ${crouchY.toFixed(1)})`}>
      {/* Flowing BACK selendang (asymmetrical, falls softly near left thigh then flicks gently out) */}
      <path
        d={`M -15 -162
            C ${-34 + s1 * 0.4} -144, ${-42 + s2 * 0.4} -106, ${-36 + s1 * 0.4} -66
            C ${-32 + s3 * 0.3} -34, ${-52 + s2 * 0.6} -8, ${-74 + s1 * 0.8} 6
            C ${-62 + s1 * 0.6} 2, ${-46 + s2 * 0.4} -12, ${-28 + s3 * 0.3} -46
            C ${-20 + s1 * 0.3} -84, ${-28 + s2 * 0.3} -126, -12 -154 Z`}
        fill={INK_BACK}
        opacity={0.7}
      />

      {/* Draped jarik / wiru skirt — subtle back train & pleat depth */}
      <path
        d={`M -20 -158
            C -28 -124, -26 -72, ${-30 + s1 * 0.15} -22
            C -34 -6, -42 2, ${-48 + s2 * 0.2} 5
            L 26 5 C 24 -44, 22 -106, 16 -158 Z`}
        fill={INK_BACK}
      />

      {/* Main fitted jarik batik skirt with graceful feminine hip & slight ankle flare */}
      <path
        d={`M -14 -158
            C -26 -136, -24 -102, -21 -62
            C -19 -32, -24 -10, ${-30 + s1 * 0.15} 4
            C -12 7, 14 7, ${36 + s2 * 0.15} 4
            C 28 -12, 22 -36, 20 -68
            C 22 -106, 24 -136, 14 -158 Z`}
        fill={INK_FRONT}
      />

      {/* Upper torso: fitted kebaya, slender neck, konde & classical dancer arms */}
      <g
        transform={`translate(0, -156) rotate(${(
          (isWashing ? 18 : isRising ? 14 * (1 - riseT) : 2) + sway
        ).toFixed(1)})`}
      >
        {/* Far graceful dancer arm */}
        {isWashing ? (
          <path
            d={`M -18 -74 C -36 -54, -30 -32, -14 ${(-88 + washMotion).toFixed(1)} L -5 ${(-86 + washMotion).toFixed(1)} C -18 -46, -20 -52, -10 -68 Z`}
            fill={INK_BACK}
          />
        ) : (
          <g>
            {/* Upper arm to elbow */}
            <path
              d="M -20 -72 C -34 -56, -42 -40, -44 -26 L -34 -24 C -31 -38, -24 -52, -12 -66 Z"
              fill={INK_BACK}
            />
            {/* Forearm curving gently upward-out in classical dance pose */}
            <path
              d={`M -44 -26 C -52 -36, -58 -48, ${(-62 + s1 * 0.18).toFixed(1)} ${(-62 + s3 * 0.15).toFixed(1)}
                  L ${(-54 + s1 * 0.18).toFixed(1)} ${(-65 + s3 * 0.15).toFixed(1)}
                  C -50 -52, -44 -40, -34 -26 Z`}
              fill={INK_BACK}
            />
            <g transform={`translate(${(-60 + s1 * 0.18).toFixed(1)}, ${(-64 + s3 * 0.15).toFixed(1)}) rotate(-26)`}>
              <DancerHand fill={INK_BACK} flip />
            </g>
          </g>
        )}

        {/* Fitted hourglass kebaya torso with kutubaru flared peplum hem */}
        <path
          d="M -21 -76
             C -24 -58, -19 -38, -13 -12
             C -16 2, -21 14, -24 26
             C -10 22, 10 24, 24 28
             C 21 14, 16 0, 13 -12
             C 19 -38, 24 -58, 20 -76
             C 10 -83, -10 -83, -21 -76 Z"
          fill={INK_FRONT}
        />

        {/* Slender neck + eerie tilted 3/4 head + konde + cunduk mentul + loose wet hair */}
        <g transform={`translate(2, -82) rotate(${(5 + Math.sin(timeSec * 1.1) * 3.5).toFixed(1)})`}>
          {/* Slender feminine neck */}
          <path d="M -5.5 6 C -6 -6, -5 -16, -4 -22 L 5 -22 C 6 -15, 6 -5, 5.5 6 Z" fill={INK_FRONT} />

          {/* Traditional sculpted Javanese konde (bun) at rear-crown */}
          <ellipse cx={-13} cy={-43} rx={13.5} ry={11} transform="rotate(-18 -13 -43)" fill={INK_FRONT} />

          {/* Subtle fan of delicate cunduk mentul hairpins tucked neatly into the konde */}
          <g stroke="#b8a782" strokeWidth={0.95} fill="#b8a782" opacity={0.34 * lightsOutFactor}>
            <path d="M -14 -50 Q -20 -58, -23 -63" fill="none" />
            <circle cx={-23} cy={-63.5} r={1.6} />
            <path d="M -9 -52 Q -12 -61, -13 -66" fill="none" />
            <circle cx={-13} cy={-66.5} r={1.7} />
            <path d="M -3 -52 Q -1 -60, 1 -65" fill="none" />
            <circle cx={1} cy={-65.5} r={1.5} />
          </g>

          {/* Loose damp dark hair streaming asymmetrically over far shoulder & back */}
          <path
            d={`M -16 -46
                C -26 -24, ${-30 + s1 * 0.2} 4, ${-24 + s2 * 0.25} 36
                C ${-20 + s1 * 0.2} 50, -14 58, ${-10 + s3 * 0.2} 66
                C -8 46, -10 24, -6 2
                C -4 -14, -4 -30, -8 -44 Z`}
            fill={INK_FRONT}
          />
          <path
            d={`M -22 -36 C -34 -12, ${-38 + s2 * 0.25} 18, ${-32 + s1 * 0.3} 48 C -26 32, -22 14, -18 -8 Z`}
            fill={INK_SHADE}
          />

          {/* Sculpted slender 3/4 female cranium & jaw */}
          <path
            d="M -13 -36 C -15 -52, -4 -60, 8 -57 C 17 -54, 20 -44, 18 -34 C 17 -26, 13 -18, 6 -15 C -2 -13, -10 -19, -12 -28 C -13 -31, -13 -33, -13 -36 Z"
            fill={INK_FRONT}
          />

          {/* Subtle downcast hair-veiled shadowed face (muted slate, NO bright white No-Face bean!) */}
          {faceReveal > 0.08 && (
            <g opacity={faceReveal * 0.36 * lightsOutFactor}>
              <path
                d="M -4 -44 C 2 -49, 13 -47, 16 -36 C 17 -28, 13 -19, 6 -16 C -1 -15, -6 -21, -7 -30 C -7 -36, -6 -41, -4 -44 Z"
                fill="#6c7e77"
              />
              {/* Soft hollow recessed eye-socket shadow (blurred, uncanny — no crisp cartoon dots) */}
              <g filter="url(#v2-soft-shadow)" fill="#060b0a" opacity={0.92}>
                <ellipse cx={2} cy={-36} rx={4.2} ry={2.4} />
                <ellipse cx={12} cy={-35} rx={3.6} ry={2.2} />
                <path d="M 8 -34 L 7 -26" stroke="#182220" strokeWidth={1.6} />
              </g>
              {/* Jagged dark wet hair strands hanging asymmetrically over forehead & left cheek */}
              <path
                d={`M -6 -50 C -4 -34, -2 -22, ${-5 + s3 * 0.15} -4
                    M 0 -52 C 1 -40, -1 -30, 0 -18
                    M 6 -52 C 7 -43, 6 -36, 7 -30
                    M 14 -48 C 17 -34, 16 -22, ${14 - s3 * 0.12} -2`}
                stroke={INK_FRONT}
                strokeWidth={2.4}
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}
        </g>

        {/* Near graceful dancer arm */}
        {isWashing ? (
          <path
            d={`M 18 -72 C 34 -52, 28 -32, 12 ${(-88 - washMotion * 0.6).toFixed(1)} L 3 ${(-86 - washMotion * 0.6).toFixed(1)} C 16 -46, 18 -52, 10 -66 Z`}
            fill={INK_FRONT}
          />
        ) : (
          <g>
            {/* Upper arm drifting outward-down */}
            <path
              d="M 19 -72 C 32 -56, 40 -40, 44 -26 L 34 -24 C 30 -38, 22 -52, 12 -66 Z"
              fill={INK_FRONT}
            />
            {/* Forearm & slender wrist poised outward */}
            <path
              d={`M 44 -26 C 50 -14, 58 -6, ${(66 + s2 * 0.15).toFixed(1)} ${(-12 + s3 * 0.15).toFixed(1)}
                  L ${(62 + s2 * 0.15).toFixed(1)} ${(-20 + s3 * 0.15).toFixed(1)}
                  C 54 -14, 48 -20, 34 -24 Z`}
              fill={INK_FRONT}
            />
            <g transform={`translate(${(64 + s2 * 0.15).toFixed(1)}, ${(-16 + s3 * 0.15).toFixed(1)}) rotate(-12)`}>
              <DancerHand fill={INK_FRONT} />
            </g>
          </g>
        )}
      </g>

      {/* Flowing FRONT selendang silk sash draped over the right wrist & trailing loosely downward */}
      <path
        d={`M 14 -158
            C 32 -154, ${48 + s2 * 0.2} -176, ${58 + s2 * 0.15} -172
            C ${66 + s1 * 0.4} -144, ${54 + s2 * 0.4} -104, ${64 + s1 * 0.5} -62
            C ${70 + s3 * 0.4} -32, ${58 + s2 * 0.6} -8, ${72 + s1 * 0.7} 8
            C ${58 + s2 * 0.5} -4, ${46 + s1 * 0.4} -26, ${52 + s3 * 0.4} -60
            C ${46 + s2 * 0.3} -102, ${56 + s1 * 0.2} -140, ${48 + s2 * 0.15} -162
            C 36 -152, 24 -148, 12 -150 Z`}
        fill={INK_BACK}
        opacity={0.76}
      />
      {/* Waist sash knot */}
      <path d="M -15 -162 C -4 -156, 8 -156, 16 -162 L 15 -153 C 6 -149, -6 -149, -15 -153 Z" fill={INK_SHADE} />
    </g>
  );
};

/* ============================================================================
 * 8. CARETAKER RIG (caretaker) — Collared Jacket, Sarung, Parted Hair & Brass Key
 * ============================================================================ */
const PakSlametRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.45) * 1.5;
  const isHandingKey = action === "hand-key";
  const armAngle = isHandingKey
    ? -62 + Math.sin(timeSec * 2.1) * 3
    : action === "warn-cane"
    ? -54 + Math.sin(timeSec * 2.0) * 4.5
    : -18;
  const keyShimmer = 0.65 + Math.sin(timeSec * 4.5) * 0.35;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Sarung with layered fold depth & sandals */}
      <path d="M -25 -126 C -30 -82, -31 -40, -29 -7 L 18 -7 C 21 -44, 21 -86, 17 -126 Z" fill={INK_BACK} />
      <path d="M -19 -126 C -22 -84, -22 -42, -19 -6 L 24 -6 C 26 -44, 24 -86, 19 -126 Z" fill={INK_FRONT} />
      <path d="M -24 -9 L 6 -7 L 6 4 L -26 4 Z" fill={INK_BACK} />
      <path d="M -4 -9 L 25 -7 L 27 4 L -6 4 Z" fill={INK_FRONT} />

      {/* Back arm */}
      <path
        d="M -17 -196 C -28 -164, -26 -130, -20 -106 L -8 -108 C -14 -132, -14 -160, -6 -190 Z"
        fill={INK_BACK}
      />

      {/* Collared button-up shirt / caretaker jacket */}
      <g transform="translate(0, -122) rotate(5)">
        <path
          d="M -23 -90 C -28 -58, -26 -22, -22 8 C -6 12, 10 12, 23 8 C 26 -26, 25 -62, 17 -90 C 7 -98, -13 -98, -23 -90 Z"
          fill={INK_FRONT}
        />
        <path d="M -15 -92 L -24 -79 L -8 -77 Z" fill={INK_FRONT} />
        <path d="M 10 -91 L 19 -80 L 6 -78 Z" fill={INK_FRONT} />

        {/* Distinct neat combed short hair & subtle mustache (contrasts gatekeeper's peci) */}
        <g transform={`translate(4, -94) rotate(${(Math.sin(timeSec * 1.1) * 2 + 2).toFixed(1)})`}>
          <AdultProfileHead kind="mustache" />
          <path
            d="M -17 -32 C -20 -46, -10 -57, 5 -57 C 14 -57, 20 -51, 20 -44 C 13 -47, 5 -48, -3 -46 C -10 -44, -14 -39, -17 -32 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm extending antique brass key */}
        <g transform={`translate(4, -78) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -8 0 C -9 18, -8 34, -6 46 L 7.5 46 C 9.5 34, 9.5 16, 7.5 0 Z" fill={INK_FRONT} />
          <g transform="translate(2, 44) rotate(-26)">
            <path d="M -5.5 0 L -4.5 38 L 5.5 38 L 6.5 0 Z" fill={INK_FRONT} />
            <path d="M -4.5 37 C -4.5 43, 0 46, 6 44 C 10 43, 9 38, 5 37 Z" fill={INK_FRONT} />
            {isHandingKey && (
              <g transform="translate(10, 40) rotate(24)" opacity={lightsOutFactor}>
                <circle cx={14} cy={0} r={22} fill="url(#lantern-halo-grad)" opacity={0.48 * keyShimmer} />
                <circle cx={4} cy={0} r={6} fill="none" stroke="#e6c072" strokeWidth={2.6} />
                <line x1={10} y1={0} x2={28} y2={0} stroke="#e6c072" strokeWidth={2.6} strokeLinecap="round" />
                <line x1={21} y1={0} x2={21} y2={6} stroke="#e6c072" strokeWidth={2.4} />
                <line x1={26} y1={0} x2={26} y2={5} stroke="#e6c072" strokeWidth={2.4} />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 9. SHOPKEEPER RIG (shopkeeper) — Draped Kerudung, Layered Daster & Pointing Hand
 * ============================================================================ */
const IbuWarungRig: React.FC<{
  action: ActorAction;
  timeSec: number;
}> = ({ action, timeSec }) => {
  const breathe = Math.sin(timeSec * 1.5) * 1.3;
  const isPointing = action === "point-frame" || action === "point-wall";
  const armAngle = isPointing ? -96 + Math.sin(timeSec * 1.8) * 2.5 : -16;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Peeking sandals */}
      <path d="M -20 -6 L 6 -5 L 7 4 L -22 4 Z" fill={INK_BACK} />
      <path d="M -2 -6 L 23 -5 L 25 4 L -4 4 Z" fill={INK_FRONT} />

      {/* Back pleated skirt & draped selendang/kerudung tail */}
      <path d="M -26 -134 C -33 -86, -37 -38, -34 -3 L 22 -3 C 24 -40, 22 -86, 18 -134 Z" fill={INK_BACK} />
      {/* Softly flowing long daster / kain skirt */}
      <path d="M -21 -134 C -27 -88, -28 -38, -26 -3 L 28 -3 C 30 -40, 27 -88, 20 -134 Z" fill={INK_FRONT} />

      {/* Upper torso */}
      <g transform="translate(0, -126)">
        {/* Far arm gently bent holding apron/shawl edge */}
        <path
          d="M -18 -72 C -32 -50, -30 -24, -18 -2 L -8 -5 C -17 -24, -18 -46, -9 -66 Z"
          fill={INK_BACK}
        />

        {/* Softly fitted blouse/daster torso with subtle waist */}
        <path
          d="M -21 -78 C -26 -54, -22 -24, -21 4 C -6 8, 8 8, 21 4 C 24 -24, 24 -54, 19 -78 C 9 -85, -11 -85, -21 -78 Z"
          fill={INK_FRONT}
        />

        {/* Back layer of draped kerudung / headscarf flowing behind shoulder */}
        <path
          d="M -20 -104 C -34 -76, -38 -42, -32 -10 L -14 -14 C -18 -44, -16 -74, -10 -98 Z"
          fill={INK_BACK}
        />

        {/* Head with realistic gentle profile framed inside draped kerudung */}
        <g transform={`translate(2, -82) rotate(${(Math.sin(timeSec * 1.2) * 1.8).toFixed(1)})`}>
          {/* Soft feminine profile */}
          <path
            d="M -8 -18 C -2 -14, 10 -12, 16 -16 C 18 -19, 19 -22, 17 -24 C 21 -25, 22 -27, 18 -30 C 19 -36, 17 -44, 10 -48 C 0 -50, -10 -44, -12 -32 C -12 -26, -11 -21, -8 -18 Z"
            fill={INK_SHADE}
          />
          {/* Flowing kerudung hood & layered front chest drape */}
          <path
            d="M -21 -28 C -24 -48, -9 -58, 7 -55 C 16 -53, 21 -45, 21 -38
               C 16 -43, 9 -44, 4 -40 C -2 -34, -3 -24, 2 -16
               C 12 -14, 23 -6, 26 18 C 12 24, -8 24, -24 18
               C -26 0, -24 -14, -21 -28 Z"
            fill={INK_FRONT}
          />
          {/* Subtle inner chin fold edge */}
          <path d="M 2 -16 C 10 -16, 16 -12, 19 -6" stroke={INK_BACK} strokeWidth={2.2} fill="none" />
        </g>

        {/* Articulated pointing front arm with bent elbow & real pointing index finger */}
        <g transform={`translate(4, -66) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -7.5 0 C -8.5 16, -7 30, -5.5 40 L 6.5 40 C 8 30, 8 16, 7 0 Z" fill={INK_FRONT} />
          <g transform={`translate(1, 38) rotate(${isPointing ? -18 : -12})`}>
            <path d="M -5.5 0 L -4.5 34 L 5 34 L 6 0 Z" fill={INK_FRONT} />
            {isPointing ? (
              /* Realistic curled hand with extended pointing index finger */
              <path
                d="M -4.5 33 L 5 33 L 7 39 L 11 52 C 11.5 55, 8 56, 7 53 L 3.5 43 L 0.5 45 C -3 45, -5.5 41, -4.5 33 Z"
                fill={INK_FRONT}
              />
            ) : (
              <path d="M -4.5 33 C -5 39, -0.5 43, 5 41 C 8.5 40, 8 35, 4.5 33 Z" fill={INK_FRONT} />
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 10. WINDOW FIGURE RIG (window-figure) — v2.0.1 Cinematic Redesign
 *     Eerie human-proportioned silhouette pressed against foggy rain-streaked
 *     glass: soft condensation breath/palm smudges, tangled cascading wet hair,
 *     dim sunken shadowed face (NO cartoon °o° dots!), and anatomical 5-finger
 *     palms pressed flat with faint glass-contact fingertip pads.
 * ============================================================================ */
const GlassPressedHand: React.FC<{ flip?: boolean; lightsOutFactor: number }> = ({
  flip = false,
  lightsOutFactor,
}) => (
  <g transform={flip ? "scale(-1, 1)" : undefined}>
    {/* Soft condensation fog smudge around pressed palm */}
    <g filter="url(#v2-mist-blur)" opacity={0.18 * lightsOutFactor}>
      <ellipse cx={4} cy={-16} rx={26} ry={34} fill="#cde0da" />
    </g>
    {/* Tapered forearm entering from below */}
    <path d="M -14 54 C -12 34, -10 16, -9 2 L 9 4 C 10 18, 13 36, 17 56 Z" fill="#060b0a" />
    {/* Anatomical splayed palm */}
    <path
      d="M -9 4 C -14 -4, -14 -16, -8 -23 C -2 -28, 8 -28, 13 -21 C 17 -14, 15 -2, 9 4 Z"
      fill="#060b0a"
    />
    {/* Thumb angled inward */}
    <path d="M 10 -6 C 18 -10, 24 -16, 26 -22 C 28 -20, 26 -13, 21 -7 C 17 -2, 13 1, 9 2 Z" fill="#060b0a" />
    {/* Index, middle, ring, pinky — slender slightly curved organic fingers */}
    <path d="M 8 -22 C 11 -34, 14 -46, 16 -53 C 19 -52, 18 -44, 16 -33 C 14 -26, 12 -22, 11 -20 Z" fill="#060b0a" />
    <path d="M 1 -25 C 2 -39, 3 -53, 4 -60 C 7 -60, 7 -51, 6.5 -38 C 6 -30, 5 -25, 4.5 -24 Z" fill="#060b0a" />
    <path d="M -5 -24 C -7 -37, -9 -49, -10 -56 C -7 -57, -5 -48, -3.5 -36 C -2.5 -29, -2 -25, -2 -24 Z" fill="#060b0a" />
    <path d="M -10 -19 C -15 -30, -19 -40, -21 -46 C -18 -47, -14 -39, -11 -30 C -9 -25, -8 -22, -7 -20 Z" fill="#060b0a" />
    {/* Subtle pale skin-pressure contact pads flattened against cold glass */}
    <g fill="#9ab0a9" opacity={0.19 * lightsOutFactor}>
      <ellipse cx={16} cy={-50} rx={2.2} ry={3.4} />
      <ellipse cx={5} cy={-57} rx={2.3} ry={3.6} />
      <ellipse cx={-8.5} cy={-53} rx={2.2} ry={3.4} />
      <ellipse cx={-19} cy={-44} rx={2.0} ry={3.0} />
      <ellipse cx={24.5} cy={-20} rx={2.4} ry={3.2} transform="rotate(35 24.5 -20)" />
      <ellipse cx={1} cy={-6} rx={6.5} ry={5.2} opacity={0.45} />
    </g>
  </g>
);

const SosokJendelaRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  progress: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, progress, lightsOutFactor }) => {
  const emerge = Math.min(1, Math.max(0, progress / 0.45));
  const sway = Math.sin(timeSec * 1.25) * 3.5;
  const hairSway = Math.sin(timeSec * 1.6) * 4;
  const tapCycle =
    action === "tap-glass" ? Math.pow(Math.max(0, Math.sin(timeSec * 4.8)), 6) * 7 : 0;
  const drip1 = (timeSec * 96) % 190;
  const drip2 = (timeSec * 82 + 65) % 190;
  const drip3 = (timeSec * 112 + 125) % 190;

  return (
    <g
      opacity={(0.72 + emerge * 0.24) * lightsOutFactor}
      transform={`translate(${sway.toFixed(1)}, ${((1 - emerge) * 14).toFixed(1)})`}
    >
      {/* Subtle breath condensation halo behind face on cold glass */}
      <g filter="url(#v2-mist-blur)" opacity={0.22 * lightsOutFactor}>
        <ellipse cx={-2} cy={-136} rx={46} ry={56} fill="#cfe0da" />
      </g>

      {/* Realistic hunched human shoulders & upper chest with smooth bottom taper */}
      <path
        d="M -72 16 C -72 -38, -58 -84, -30 -104 C -14 -114, 14 -114, 30 -104 C 58 -84, 72 -38, 72 16
           C 50 32, -50 32, -72 16 Z"
        fill="#050908"
      />
      <g filter="url(#v2-mist-blur)" opacity={0.78}>
        <ellipse cx={0} cy={22} rx={68} ry={18} fill="#050908" />
      </g>

      {/* Slender neck */}
      <path d="M -11 -102 L -9 -128 L 9 -128 L 11 -102 Z" fill="#050908" />

      {/* Left splayed hand resting lower against foggy pane */}
      <g transform={`translate(-76, ${(-42 + tapCycle * 0.25).toFixed(1)}) rotate(-14)`}>
        <GlassPressedHand lightsOutFactor={lightsOutFactor} />
      </g>

      {/* Right splayed hand raised higher tapping slowly on glass */}
      <g transform={`translate(72, ${(-92 - tapCycle).toFixed(1)}) rotate(12)`}>
        <GlassPressedHand flip lightsOutFactor={lightsOutFactor} />
      </g>

      {/* Eerie tilted human-proportioned head & cascading tangled wet hair */}
      <g transform={`translate(-2, -148) rotate(${(-7 + Math.sin(timeSec * 0.85) * 2.8).toFixed(1)})`}>
        {/* Layered jagged wet hair silhouette framing cranium & shoulders */}
        <path
          d={`M -26 -22
              C -30 -52, -14 -68, 0 -68
              C 16 -68, 30 -52, 27 -22
              C 36 6, ${40 + hairSway} 42, ${32 + hairSway} 74
              L 20 50 L ${16 - hairSway * 0.4} 78 L 4 56 L -8 76 L ${-18 + hairSway * 0.4} 48 L ${-30 + hairSway} 72
              C ${-38 + hairSway} 40, -34 6, -26 -22 Z`}
          fill="#050908"
        />

        {/* Moody sculpted sunken pale-slate face half-hidden in wet hair (soft-blurred into shadow) */}
        <path
          d="M -16 -28 C -18 -46, -8 -56, 1 -56 C 10 -56, 18 -44, 16 -26 C 15 -12, 8 1, 0 3 C -8 1, -15 -12, -16 -28 Z"
          fill="#758881"
          opacity={0.38 * lightsOutFactor}
          filter="url(#v2-soft-shadow)"
        />
        {/* Soft vertical cheekbone/temple shading */}
        <path
          d="M -16 -28 C -12 -18, -8 -8, 0 4 C -10 0, -16 -12, -16 -28 Z M 16 -28 C 12 -18, 8 -8, 0 4 C 10 0, 16 -12, 16 -28 Z"
          fill="#0a1210"
          opacity={0.55}
        />
        {/* Soft blurred hollow recessed eye sockets & faint nose-bridge shadow */}
        <g filter="url(#v2-soft-shadow)" fill="#040706" opacity={0.94}>
          <ellipse cx={-7} cy={-30} rx={4.8} ry={3.0} />
          <ellipse cx={7} cy={-29} rx={4.8} ry={3.0} />
          <path d="M 0 -29 L -0.5 -16" stroke="#182320" strokeWidth={2.0} />
          <ellipse cx={0} cy={-7} rx={3.8} ry={1.6} opacity={0.62} />
        </g>

        {/* Fine dripping tangled hair strands crossing forehead & cheeks */}
        <path
          d={`M -16 -52 C -14 -30, -15 -10, ${-18 + hairSway * 0.4} 22
              M -9 -56 C -8 -38, -11 -24, -10 -4
              M -1 -58 C -2 -44, 0 -34, -1 -20
              M 8 -56 C 9 -38, 11 -20, 9 4
              M 15 -50 C 17 -28, 16 -6, ${19 - hairSway * 0.4} 26
              M -25 -30 C -34 -2, ${-40 + hairSway} 28, ${-38 + hairSway} 56
              M 25 -28 C 35 0, ${40 - hairSway} 30, ${37 - hairSway} 58`}
          stroke="#050908"
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Soft water droplets sliding down glass pane (framed cleanly outside torso center) */}
      <g fill="rgba(202, 226, 220, 0.34)">
        <ellipse cx={-48} cy={-160 + drip1 * 0.7} rx={1.6} ry={5.5} />
        <ellipse cx={44} cy={-172 + drip2 * 0.65} rx={1.5} ry={5} />
        <ellipse cx={58} cy={-150 + drip3 * 0.6} rx={1.6} ry={5.2} />
      </g>
    </g>
  );
};
