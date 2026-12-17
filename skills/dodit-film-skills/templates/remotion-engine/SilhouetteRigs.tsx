import React from "react";
import { ActorAction, ActorPlacement } from "./types";

const INK_FRONT = "#050908";
const INK_BACK = "#1c2c26"; // Misty deep pine-slate for back limbs (crisp silhouette depth separation)

interface RigRenderProps {
  actor: ActorPlacement;
  timeSec: number;
  progress: number;
  lightsOutFactor?: number;
}

/**
 * Articulated 2D cut-out silhouette rigs for DODIT Film Skills v2.0 (10 articulated actor types, 18 actions).
 * Seamless solid shadow ink for front torso/limbs + lighter charcoal for far limbs.
 * Origin (0, 0) sits cleanly at ground baseline beneath the character's feet.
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
  const scale = actor.scale ?? 1;
  const dir = actor.flipX ? -1 : 1;
  const filter =
    actor.depth === "far"
      ? "url(#v2-far-blur)"
      : actor.depth === "mid"
      ? "url(#v2-mid-blur)"
      : undefined;

  return (
    <g
      transform={`translate(${curX.toFixed(1)}, ${curY.toFixed(1)}) scale(${(
        scale * dir
      ).toFixed(3)}, ${scale.toFixed(3)})`}
      opacity={actor.opacity ?? 1}
      filter={filter}
    >
      {/* Soft ground contact shadow */}
      <ellipse cx={0} cy={4} rx={44} ry={8} fill="rgba(5,3,1,0.72)" />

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
        <IbuWarungRig
          action={actor.action}
          timeSec={timeSec}
        />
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
  const isWalking = action === "walk" || action === "run-panic";
  const freq = action === "run-panic" ? 9.5 * speed : 4.2 * speed;
  const phase = timeSec * freq;

  const strideAmp = action === "run-panic" ? 36 : isWalking ? 24 : 0;
  const bob = isWalking
    ? Math.abs(Math.sin(phase)) * (action === "run-panic" ? 11 : 5.5)
    : Math.sin(timeSec * 1.8) * 1.8;

  const isCrouching = action === "crouch-tent" || action === "point-wall";
  const frontHip = isWalking
    ? Math.sin(phase) * strideAmp
    : isCrouching
    ? -54
    : action === "stagger"
    ? -14
    : 3;
  const frontKnee = isWalking
    ? Math.max(0, -Math.cos(phase)) * (action === "run-panic" ? 56 : 36)
    : isCrouching
    ? 96
    : 6;

  const backHip = isWalking
    ? -Math.sin(phase) * strideAmp
    : isCrouching
    ? -42
    : action === "stagger"
    ? 18
    : -4;
  const backKnee = isWalking
    ? Math.max(0, Math.cos(phase)) * (action === "run-panic" ? 56 : 36)
    : isCrouching
    ? 86
    : 8;

  const torsoLean =
    action === "run-panic"
      ? 20
      : action === "crouch-tent"
      ? 20
      : action === "point-wall"
      ? 14
      : action === "stagger"
      ? -10
      : isWalking
      ? 8
      : action === "freeze"
      ? -3
      : 2;

  const headTilt =
    action === "freeze" || action === "point-wall"
      ? -12 + Math.sin(timeSec * 0.9) * 2
      : Math.sin(timeSec * 1.4) * 2.5;

  const frontShoulder =
    action === "raise-lantern" || flashlight
      ? -46 + Math.sin(timeSec * 2.1) * 4
      : action === "point-wall"
      ? -84 + Math.sin(timeSec * 2.6) * 3
      : action === "point-frame"
      ? -118 + Math.sin(timeSec * 1.4) * 2
      : action === "crouch-tent"
      ? -34
      : action === "run-panic"
      ? -Math.sin(phase) * 44
      : isWalking
      ? -Math.sin(phase) * 22
      : 8;

  const frontElbow =
    action === "raise-lantern" || flashlight
      ? -28
      : action === "point-wall" || action === "point-frame"
      ? -14
      : action === "crouch-tent"
      ? -52
      : action === "run-panic"
      ? -62
      : -18;

  const backShoulder =
    action === "run-panic"
      ? Math.sin(phase) * 42
      : isWalking
      ? Math.sin(phase) * 20
      : -10;

  const hasCarrier = variant === "protagonist" && !noPack;
  const hasDaypack = variant === "companion" && !noPack;
  const crouchDrop = isCrouching ? 48 : 0;

  return (
    <g transform={`translate(0, ${(-bob + crouchDrop).toFixed(1)})`}>
      {/* FAR LEG (lighter charcoal for clear depth reading) */}
      <g transform={`translate(-4, -128) rotate(${backHip.toFixed(1)})`}>
        <path
          d="M -11 0 C -13 24, -10 48, -8 64 L 10 64 C 12 46, 13 22, 10 0 Z"
          fill={INK_BACK}
        />
        <g transform={`translate(1, 62) rotate(${backKnee.toFixed(1)})`}>
          <path
            d="M -9 0 C -10 22, -8 46, -7 62 L 8 62 C 10 44, 10 20, 8 0 Z"
            fill={INK_BACK}
          />
          <path d="M -8 58 L 19 60 C 23 61, 24 68, 19 70 L -10 70 Z" fill={INK_BACK} />
        </g>
      </g>

      {/* FAR ARM */}
      <g transform={`translate(2, -214) rotate(${(torsoLean + backShoulder).toFixed(1)})`}>
        <path d="M -8 0 C -9 18, -8 34, -6 48 L 8 48 C 10 34, 9 18, 8 0 Z" fill={INK_BACK} />
        <g transform="translate(1, 46) rotate(-22)">
          <path d="M -6 0 L -5 42 L 6 42 L 7 0 Z" fill={INK_BACK} />
          <ellipse cx={1} cy={46} rx={6} ry={7} fill={INK_BACK} />
        </g>
      </g>

      {/* TORSO + PACK + HEAD (seamless solid silhouette) */}
      <g transform={`translate(0, -124) rotate(${torsoLean.toFixed(1)})`}>
        {/* Hiking Carrier Backpack (Raka) */}
        {hasCarrier && (
          <g transform="translate(-14, -112)">
            <ellipse cx={-20} cy={4} rx={16} ry={11} fill="#0b1210" />
            <path
              d="M -42 12 C -46 38, -45 86, -34 106 L -2 104 L 2 14 C -8 8, -32 8, -42 12 Z"
              fill="#09100e"
            />
            <path d="M -46 38 C -54 50, -52 74, -42 84 Z" fill="#101a17" />
            <line x1={-32} y1={-18} x2={-22} y2={20} stroke="#14211d" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}

        {/* Smaller Daypack (Bayu) */}
        {hasDaypack && (
          <path
            d="M -38 -94 C -46 -72, -44 -34, -30 -16 L -4 -18 L 0 -92 C -12 -100, -30 -100, -38 -94 Z"
            fill="#0b1310"
          />
        )}

        {/* Organic jacket torso */}
        <path
          d="M -21 -98 C -25 -72, -23 -32, -18 6 L 20 6 C 24 -28, 25 -68, 18 -98 C 8 -106, -10 -106, -21 -98 Z"
          fill={INK_FRONT}
        />

        {/* Collar / Hood bulge for Bayu */}
        {variant === "companion" && (
          <path d="M -20 -96 C -30 -104, -26 -116, -12 -114 L 4 -102 Z" fill={INK_FRONT} />
        )}

        {/* HEAD */}
        <g transform={`translate(2, -106) rotate(${headTilt.toFixed(1)})`}>
          <rect x={-8} y={-10} width={15} height={18} rx={4} fill={INK_FRONT} />
          <path
            d="M -18 -26 C -21 -44, -8 -56, 8 -54 C 20 -52, 24 -40, 22 -30 C 25 -26, 26 -23, 22 -21 C 23 -16, 20 -11, 14 -10 C 8 -8, -4 -8, -12 -14 C -17 -17, -18 -21, -18 -26 Z"
            fill={INK_FRONT}
          />
          {variant === "protagonist" && (
            <path d="M -19 -34 C -22 -52, -4 -61, 14 -54 C 4 -50, -10 -44, -19 -34 Z" fill={INK_FRONT} />
          )}
          {variant === "young-guard" && (
            <path d="M -17 -40 L -14 -56 L 18 -55 L 21 -41 Z" fill={INK_FRONT} />
          )}
        </g>

        {/* FRONT ARM */}
        <g transform={`translate(4, -88) rotate(${frontShoulder.toFixed(1)})`}>
          <path
            d="M -10 0 C -11 18, -9 36, -7 50 L 9 50 C 11 35, 11 17, 9 0 Z"
            fill={INK_FRONT}
          />
          <g transform={`translate(1, 48) rotate(${frontElbow.toFixed(1)})`}>
            <path
              d="M -7 0 C -7 16, -6 32, -5 44 L 7 44 C 8 31, 8 15, 7 0 Z"
              fill={INK_FRONT}
            />
            {action === "point-wall" || action === "point-frame" ? (
              <path d="M -5 42 L 6 42 L 10 62 L 4 62 L 1 50 L -5 50 Z" fill={INK_FRONT} />
            ) : (
              <path d="M -5 42 C -6 49, 0 54, 8 52 C 13 50, 12 43, 6 42 Z" fill={INK_FRONT} />
            )}

            {/* Handheld Flashlight with volumetric mist beam */}
            {flashlight && (
              <g transform="translate(8, 46) rotate(56)">
                <rect x={-4} y={-4} width={22} height={9} rx={2} fill="#140d08" />
                {lightsOutFactor > 0.25 && (
                  <g opacity={0.44 * lightsOutFactor}>
                    <polygon
                      points="18,-3 370,-105 370,115 18,5"
                      fill="url(#flashlight-beam-grad)"
                    />
                    <defs>
                      <linearGradient id="flashlight-beam-grad" x1="0" y1="0.5" x2="1" y2="0.5">
                        <stop offset="0%" stopColor="#ffe7b0" stopOpacity="0.72" />
                        <stop offset="45%" stopColor="#e5bf79" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#e5bf79" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </g>
                )}
              </g>
            )}

            {/* Handheld hanging lantern */}
            {lantern && (
              <g transform={`translate(8, 48) rotate(${(-frontShoulder - frontElbow - torsoLean).toFixed(1)})`}>
                <LanternProp timeSec={timeSec} lightsOutFactor={lightsOutFactor} />
              </g>
            )}
          </g>
        </g>
      </g>

      {/* FRONT LEG */}
      <g transform={`translate(5, -124) rotate(${frontHip.toFixed(1)})`}>
        <path
          d="M -13 0 C -14 25, -11 49, -9 65 L 11 65 C 13 47, 14 23, 12 0 Z"
          fill={INK_FRONT}
        />
        <g transform={`translate(1, 63) rotate(${frontKnee.toFixed(1)})`}>
          <path
            d="M -10 0 C -11 22, -9 46, -8 63 L 9 63 C 11 45, 11 21, 9 0 Z"
            fill={INK_FRONT}
          />
          <path d="M -9 59 L 21 61 C 25 63, 25 70, 20 71 L -11 71 Z" fill={INK_FRONT} />
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 2. TRADITIONAL ELDER RIG (elder)
 *    Traditional headcloth/turban, draped sarung, vertical cane, lampu teplok
 * ============================================================================ */
const ElderRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  speed: number;
  lantern: boolean;
  lightsOutFactor: number;
}> = ({ action, timeSec, speed, lantern, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.5) * 1.8;
  const isWalking = action === "walk";
  const phase = timeSec * 2.8 * speed;
  const warnLift =
    action === "warn-cane"
      ? -44 + Math.sin(timeSec * 2.2) * 5
      : action === "raise-lantern"
      ? -58 + Math.sin(timeSec * 1.6) * 4
      : -18;

  const headNod =
    action === "warn-cane" ? 6 + Math.sin(timeSec * 1.7) * 4 : Math.sin(timeSec * 1.1) * 2.5;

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
        d={`M -28 -118 C -34 -74, -36 -30, ${-34 + backLegShift * 0.4} -6 L ${24 + backLegShift * 0.3} -6 C 28 -36, 28 -80, 22 -118 Z`}
        fill={INK_BACK}
      />

      {/* Draped Sarung — main front silhouette */}
      <path
        d={`M -22 -120 C -26 -78, -25 -32, ${-20 + frontLegShift * 0.4} -5 L ${30 + frontLegShift * 0.3} -5 C 32 -38, 28 -82, 22 -120 Z`}
        fill={INK_FRONT}
      />

      {/* Front foot */}
      <path
        d={`M ${-4 + frontLegShift} -8 L ${24 + frontLegShift} -6 L ${26 + frontLegShift} 4 L ${-6 + frontLegShift} 4 Z`}
        fill={INK_FRONT}
      />

      {/* Far arm resting cleanly on upright gnarled bamboo cane (teken) planted firmly on the ground */}
      <g>
        <path
          d="M 10 -192 C 26 -170, 36 -144, 44 -120 L 32 -114 C 22 -138, 12 -162, 0 -184 Z"
          fill={INK_BACK}
        />
        {/* Upright gnarled wooden cane planted at y=4 */}
        <path
          d="M 38 -124 C 42 -82, 46 -38, 48 4"
          stroke="#1b120b"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 30 -122 C 36 -134, 48 -134, 46 -120"
          stroke="#1b120b"
          strokeWidth={5.5}
          fill="none"
          strokeLinecap="round"
        />
      </g>

      {/* Slightly stooped elder upper torso */}
      <g transform="translate(0, -118) rotate(11)">
        <path
          d="M -24 -86 C -30 -58, -28 -24, -22 8 L 24 8 C 28 -26, 26 -62, 18 -88 C 6 -95, -14 -94, -24 -86 Z"
          fill={INK_FRONT}
        />

        {/* Head with authentic Traditional headcloth silhouette */}
        <g transform={`translate(6, -94) rotate(${headNod.toFixed(1)})`}>
          <rect x={-9} y={-8} width={16} height={16} rx={4} fill={INK_FRONT} />
          <path
            d="M -16 -24 C -18 -40, -6 -50, 8 -48 C 20 -46, 24 -36, 22 -26 C 26 -22, 26 -18, 21 -16 C 21 -11, 18 -6, 11 -5 C 4 -4, -8 -6, -14 -13 Z"
            fill={INK_FRONT}
          />
          <path
            d="M -24 -34 C -26 -50, -8 -58, 14 -53 C 22 -51, 24 -44, 21 -38 C 6 -41, -12 -38, -24 -34 Z"
            fill={INK_FRONT}
          />
          <path
            d="M -22 -36 C -34 -38, -36 -26, -26 -22 C -32 -16, -30 -8, -22 -14 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm holding oil lantern (lampu teplok) */}
        <g transform={`translate(-2, -76) rotate(${warnLift.toFixed(1)})`}>
          <path
            d="M -10 0 C -11 18, -9 34, -7 48 L 9 48 C 11 34, 11 16, 9 0 Z"
            fill={INK_FRONT}
          />
          <g transform="translate(2, 46) rotate(-32)">
            <path d="M -7 0 L -5 40 L 7 40 L 8 0 Z" fill={INK_FRONT} />
            <path
              d="M -5 38 L 6 38 L 16 44 C 19 46, 17 50, 12 49 L 4 46 L 0 51 C -5 50, -7 45, -5 38 Z"
              fill={INK_FRONT}
            />
            {lantern && (
              <g transform={`translate(10, 44) rotate(${(-warnLift + 21).toFixed(1)})`}>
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
 * 3. TOWERING SAMARANTU ENTITY RIG (Seamless 3-Meter Wayang Shadow Guardian)
 * ============================================================================ */
const SamarantuRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  speed: number;
  progress: number;
}> = ({ action, timeSec, speed, progress }) => {
  const sway = Math.sin(timeSec * 1.2 * speed) * 4;
  const clothWave1 = Math.sin(timeSec * 2.1) * 14;
  const clothWave2 = Math.cos(timeSec * 1.7 + 0.8) * 18;

  const bendAngle =
    action === "bend-down"
      ? 10 + Math.min(1, progress * 1.15) * 44
      : action === "loom"
      ? 6 + Math.sin(timeSec * 0.9) * 3
      : 4;

  const armReach =
    action === "bend-down"
      ? -28 - Math.min(1, progress * 1.2) * 28
      : -12 + Math.sin(timeSec * 1.3) * 7;

  return (
    <g transform={`translate(0, ${(Math.sin(timeSec * 1.4) * 5).toFixed(1)})`}>
      {/* Flowing shadow-smoke lower body seamlessly tapered into waist */}
      <path
        d={`M -26 -248 C -46 -175, ${-68 + clothWave1 * 0.6} -68, ${-64 + clothWave1} 8
            C -36 -10, -18 12, 0 2
            C 20 14, 42 -8, ${68 + clothWave2} 10
            C ${62 + clothWave2 * 0.5} -75, 44 -175, 26 -248 Z`}
        fill={INK_FRONT}
      />
      {/* Soft wispy tattered shawl edges drifting outward */}
      <path
        d={`M -24 -270 C ${-82 + clothWave2} -175, ${-102 + clothWave1} -72, ${-92 + clothWave1} -8
            C -68 -24, -48 -18, -36 -38 Z`}
        fill={INK_BACK}
        opacity={0.55}
      />
      <path
        d={`M 24 -270 C ${82 + clothWave1} -168, ${102 + clothWave2} -64, ${88 + clothWave2} -14
            C 66 -28, 46 -22, 34 -44 Z`}
        fill={INK_BACK}
        opacity={0.55}
      />

      {/* Elongated upper torso & looming spine (zero internal strokes!) */}
      <g transform={`translate(0, -230) rotate(${(bendAngle + sway * 0.4).toFixed(1)})`}>
        {/* Far elongated spindly arm */}
        <g transform={`translate(-14, -158) rotate(${(-armReach * 0.7 + 16).toFixed(1)})`}>
          <path d="M -9 0 C -11 45, -8 95, -5 135 L 7 135 C 10 92, 10 42, 8 0 Z" fill={INK_BACK} />
          <g transform="translate(1, 132) rotate(-18)">
            <path d="M -6 0 L -4 115 L 5 115 L 7 0 Z" fill={INK_BACK} />
            <WayangSplayedHand fill={INK_BACK} />
          </g>
        </g>

        {/* Narrow gaunt torso blending smoothly into lower robe */}
        <path
          d="M -36 -178 C -42 -128, -28 -52, -26 24 L 26 24 C 28 -52, 42 -128, 34 -178 C 14 -192, -16 -192, -36 -178 Z"
          fill={INK_FRONT}
        />

        {/* High Javanese shoulder-mantle flare */}
        <path
          d="M -52 -166 C -30 -196, 30 -196, 52 -166 C 34 -156, -34 -156, -52 -166 Z"
          fill={INK_FRONT}
        />

        {/* Long eerie neck + subtle Javanese antique crown/konde silhouette */}
        <g transform={`translate(4, -186) rotate(${(Math.sin(timeSec * 1.1) * 5 + 8).toFixed(1)})`}>
          <path d="M -10 10 C -10 -14, -8 -28, -7 -40 L 9 -40 C 10 -26, 10 -10, 10 10 Z" fill={INK_FRONT} />
          <path
            d="M -18 -58 C -22 -84, -8 -102, 8 -98 C 22 -94, 26 -74, 22 -56 C 24 -48, 16 -36, 4 -34 C -8 -34, -16 -44, -18 -58 Z"
            fill={INK_FRONT}
          />
          <path
            d="M -22 -74 C -36 -96, -24 -126, -4 -140 C 0 -116, 14 -126, 16 -104 C 24 -116, 32 -96, 20 -78 C 8 -88, -10 -86, -22 -74 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Near elongated arm dangling with splayed wayang fingers */}
        <g transform={`translate(18, -158) rotate(${armReach.toFixed(1)})`}>
          <path
            d="M -10 0 C -11 48, -9 98, -6 142 L 8 142 C 11 96, 11 46, 9 0 Z"
            fill={INK_FRONT}
          />
          <g transform="translate(1, 138) rotate(-14)">
            <path d="M -7 0 L -5 124 L 6 124 L 8 0 Z" fill={INK_FRONT} />
            <WayangSplayedHand fill={INK_FRONT} />
          </g>
        </g>
      </g>
    </g>
  );
};

const WayangSplayedHand: React.FC<{ fill: string }> = ({ fill }) => (
  <g transform="translate(0, 120)">
    <path
      d="M -6 0 L 6 0 L 18 28 L 13 30 L 6 12 L 10 44 L 5 45 L 1 16 L -1 48 L -6 47 L -4 15 L -13 40 L -17 37 L -8 10 L -19 22 L -21 17 Z"
      fill={fill}
    />
  </g>
);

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
          <circle
            cx={0}
            cy={24}
            r={92 * pulse}
            fill="url(#lantern-halo-grad)"
          />
        </g>
      )}
      <path d="M -8 10 C -8 -2, 8 -2, 8 10" stroke="#181009" strokeWidth={2.2} fill="none" />
      <path d="M -11 10 L 11 10 L 8 15 L -8 15 Z" fill={INK_FRONT} />
      <path d="M -8 15 C -11 21, -11 29, -7 33 L 7 33 C 11 29, 11 21, 8 15 Z" fill="rgba(255, 212, 128, 0.78)" opacity={lightsOutFactor} />
      {lightsOutFactor > 0.2 && (
        <ellipse cx={0} cy={25} rx={3.2 * pulse} ry={5.5 * pulse} fill="#fff4d2" />
      )}
      <path d="M -9 33 L 9 33 L 12 40 L -12 40 Z" fill={INK_FRONT} />
    </g>
  );
};

/* ============================================================================
 * 5. ORNATE JAVANESE GUNUNGAN / KAYON SILHOUETTE
 *    Backlit filigree Kalpataru tree-of-life & Paduraksa temple gate cutouts
 * ============================================================================ */
export const GununganSilhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  glowColor?: string;
}> = ({ x, y, scale = 1, opacity = 1, glowColor = "#f0cb88" }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
    {/* Ornate scalloped Meru flame-leaf Gunungan silhouette */}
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
    {/* Pedestal handle (gapit) */}
    <rect x={-10} y={102} width={20} height={72} rx={3} fill={INK_FRONT} />

    {/* Ornate backlit filigree cutouts: Paduraksa gate + Kalpataru curling branches */}
    <g fill={glowColor} opacity={0.34}>
      {/* Tiered Javanese Paduraksa temple archway at base */}
      <path d="M -64 88 L -64 36 L -46 22 L -32 10 L 0 -4 L 32 10 L 46 22 L 64 36 L 64 88 L 48 88 L 48 42 L 24 26 L 0 18 L -24 26 L -48 42 L -48 88 Z" />
      <path d="M -14 88 L -14 48 C -14 36, 14 36, 14 48 L 14 88 Z" />
      {/* Delicate symmetrical curling Kalpataru branch filigree */}
      <path
        d="M -6 -22 C -42 -36, -86 -26, -108 -52 C -84 -58, -54 -56, -24 -46 Z
           M 6 -22 C 42 -36, 86 -26, 108 -52 C 84 -58, 54 -56, 24 -46 Z"
      />
      <path
        d="M -6 -76 C -48 -88, -86 -82, -102 -106 C -76 -112, -46 -108, -18 -96 Z
           M 6 -76 C 48 -88, 86 -82, 102 -106 C 76 -112, 46 -108, 18 -96 Z"
      />
      <path
        d="M -5 -128 C -38 -140, -68 -138, -78 -158 C -56 -162, -34 -156, -14 -144 Z
           M 5 -128 C 38 -140, 68 -138, 78 -158 C 56 -162, 34 -156, 14 -144 Z"
      />
      <path
        d="M -4 -178 C -26 -190, -46 -192, -52 -208 C -36 -210, -22 -202, -10 -192 Z
           M 4 -178 C 26 -190, 46 -192, 52 -208 C 36 -210, 22 -202, 10 -192 Z"
      />
      {/* Central Kalpataru spine & diamond crest */}
      <path d="M 0 -292 L 7 -268 L 0 -244 L -7 -268 Z" />
      <path d="M 0 -232 L 9 -208 L 0 -184 L -9 -208 Z" />
      <path d="M 0 -170 L 10 -142 L 0 -114 L -10 -142 Z" />
    </g>
  </g>
);

/* ============================================================================
 * 6. PAK TARNO RIG — Old Baturraden Parking Attendant with Kopiah & Kretek Ember
 * ============================================================================ */
const PakTarnoRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.4) * 1.6;
  const puffCycle = 0.5 + 0.5 * Math.sin(timeSec * 1.35);
  const armAngle =
    action === "smoke-kretek"
      ? -72 - puffCycle * 22
      : action === "warn-cane"
      ? -62 + Math.sin(timeSec * 2.0) * 5
      : -24;
  const emberBright = 0.55 + puffCycle * 0.45;
  const smokeRise = (timeSec * 28) % 90;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Back leg & sandal */}
      <path d="M -18 -120 L -16 -6 L 4 -6 L 8 -120 Z" fill={INK_BACK} />
      <path d="M -18 -8 L 12 -6 L 13 4 L -20 4 Z" fill={INK_BACK} />

      {/* Front leg & trouser */}
      <path d="M -6 -122 L -4 -6 L 20 -6 L 22 -122 Z" fill={INK_FRONT} />
      <path d="M -6 -8 L 24 -6 L 25 4 L -8 4 Z" fill={INK_FRONT} />

      {/* Far arm tucked by hip */}
      <path
        d="M -18 -196 C -30 -166, -30 -132, -22 -106 L -10 -108 C -16 -134, -14 -162, -6 -190 Z"
        fill={INK_BACK}
      />

      {/* Slightly hunched jacket torso with collar */}
      <g transform="translate(0, -120) rotate(6)">
        <path
          d="M -25 -90 C -30 -60, -28 -22, -22 8 L 24 8 C 28 -26, 26 -62, 18 -90 C 8 -98, -14 -98, -25 -90 Z"
          fill={INK_FRONT}
        />
        {/* Jacket collar lapel */}
        <path d="M -18 -92 L -26 -80 L -10 -78 Z" fill={INK_FRONT} />

        {/* Head wearing classic worn kopiah/peci */}
        <g transform={`translate(5, -96) rotate(${(Math.sin(timeSec * 1.1) * 2.5 + 3).toFixed(1)})`}>
          <rect x={-8} y={-10} width={15} height={18} rx={4} fill={INK_FRONT} />
          <path
            d="M -16 -24 C -18 -38, -6 -48, 8 -46 C 19 -44, 23 -34, 21 -25 C 25 -21, 25 -18, 20 -16 C 20 -11, 17 -6, 10 -5 C 3 -4, -8 -6, -14 -13 Z"
            fill={INK_FRONT}
          />
          {/* Classic flat-topped worn Indonesian kopiah / peci */}
          <path
            d="M -20 -36 L -18 -56 C -6 -60, 12 -59, 22 -54 L 22 -36 C 10 -39, -8 -39, -20 -36 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm holding kretek cigarette with glowing orange-red ember */}
        <g transform={`translate(2, -78) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -9 0 C -10 18, -9 34, -7 46 L 8 46 C 10 34, 10 16, 8 0 Z" fill={INK_FRONT} />
          <g transform="translate(2, 44) rotate(-38)">
            <path d="M -6 0 L -5 38 L 6 38 L 7 0 Z" fill={INK_FRONT} />
            <ellipse cx={2} cy={41} rx={7} ry={6} fill={INK_FRONT} />
            {/* Kretek cigarette stick */}
            <line x1={6} y1={40} x2={28} y2={35} stroke="#2a221c" strokeWidth={3.2} strokeLinecap="round" />
            {/* Glowing red-orange kretek ember */}
            <circle
              cx={29}
              cy={35}
              r={26 * emberBright}
              fill="url(#kretek-ember-grad)"
              opacity={0.75 * lightsOutFactor}
            />
            <circle cx={29} cy={35} r={3.2} fill="#ffae60" opacity={emberBright * lightsOutFactor} />
            {/* Wispy rising kretek smoke */}
            <path
              d={`M 29 31 Q ${24 + Math.sin(timeSec * 2.2) * 8} ${12 - smokeRise * 0.35} ${32 + Math.cos(timeSec * 1.8) * 10} ${-16 - smokeRise * 0.55}`}
              stroke="rgba(210, 226, 214, 0.32)"
              strokeWidth={3.2}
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
 * 7. DANCER SPIRIT RIG — Faceless Traditional Kebaya Dancer
 * ============================================================================ */
const PenariLenggerRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  progress: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, progress, lightsOutFactor }) => {
  const isWashing = action === "wash-face";
  const isTurning = action === "turn-head";
  const isRising = action === "rise-dread";

  const riseT = isRising ? Math.min(1, progress * 1.15) : isTurning ? 0.35 : 0;
  const crouchY = isWashing ? 68 : 68 * (1 - riseT);
  const selendangWave1 = Math.sin(timeSec * 1.9) * 18;
  const selendangWave2 = Math.cos(timeSec * 1.5 + 0.7) * 22;
  const washMotion = isWashing ? Math.sin(timeSec * 2.8) * 9 : 0;
  const headTurnReveal = isTurning
    ? Math.min(1, Math.max(0, (progress - 0.15) / 0.65))
    : isRising
    ? 1
    : 0;

  return (
    <g transform={`translate(0, ${crouchY.toFixed(1)})`}>
      {/* Flowing dark jarik skirt / lower kebaya */}
      <path
        d={`M -28 -148 C -36 -96, -46 -42, ${-48 + selendangWave1 * 0.25} 6
            L ${46 + selendangWave2 * 0.25} 6
            C 44 -44, 34 -96, 26 -148 Z`}
        fill={INK_FRONT}
      />

      {/* Floating Lengger selendang (scarf) drifting eerily in the sulfur steam */}
      <path
        d={`M -22 -218 C ${-78 + selendangWave1} -162, ${-108 + selendangWave2} -96, ${-92 + selendangWave1} -24
            C ${-68 + selendangWave2 * 0.6} -48, ${-58 + selendangWave1 * 0.5} -106, -24 -168 Z`}
        fill={INK_BACK}
        opacity={0.78}
      />
      <path
        d={`M 22 -218 C ${82 + selendangWave2} -158, ${116 + selendangWave1} -88, ${96 + selendangWave2} -18
            C ${70 + selendangWave1 * 0.6} -46, ${58 + selendangWave2 * 0.5} -102, 24 -168 Z`}
        fill={INK_BACK}
        opacity={0.72}
      />

      {/* Graceful narrow kebaya upper torso */}
      <g
        transform={`translate(0, -142) rotate(${(
          (isWashing ? 18 : 18 * (1 - riseT)) +
          Math.sin(timeSec * 1.1) * 2
        ).toFixed(1)})`}
      >
        <path
          d="M -22 -84 C -26 -58, -16 -24, -18 8 L 18 8 C 16 -24, 26 -58, 22 -84 C 10 -92, -10 -92, -22 -84 Z"
          fill={INK_FRONT}
        />

        {/* Arms: cupping water to wash face OR hanging eerie & poised while turning/rising */}
        {isWashing ? (
          <>
            <path
              d={`M -20 -78 C -34 -56, -28 -36, -12 ${(-94 + washMotion).toFixed(1)} L -2 ${(-92 + washMotion).toFixed(1)} C -14 -48, -18 -56, -10 -72 Z`}
              fill={INK_BACK}
            />
            <path
              d={`M 18 -78 C 34 -56, 26 -38, 10 ${(-94 - washMotion * 0.6).toFixed(1)} L 0 ${(-92 - washMotion * 0.6).toFixed(1)} C 12 -48, 16 -56, 8 -72 Z`}
              fill={INK_FRONT}
            />
          </>
        ) : (
          <>
            <path
              d={`M -20 -78 C -36 -38, ${-42 + selendangWave1 * 0.3} 4, ${-34 + selendangWave1 * 0.4} 44
                  L ${-22 + selendangWave1 * 0.4} 42 C ${-28 + selendangWave1 * 0.2} 6, -24 -34, -12 -72 Z`}
              fill={INK_BACK}
            />
            <path
              d={`M 20 -78 C 36 -36, ${44 + selendangWave2 * 0.3} 6, ${36 + selendangWave2 * 0.4} 46
                  L ${24 + selendangWave2 * 0.4} 44 C ${30 + selendangWave2 * 0.2} 8, 24 -34, 12 -72 Z`}
              fill={INK_FRONT}
            />
          </>
        )}

        {/* Head + Long Wet Flowing Hair + CHILLING BLANK FACELESS OVAL REVEAL */}
        <g transform={`translate(0, -94) rotate(${(Math.sin(timeSec * 1.2) * 3.5).toFixed(1)})`}>
          {/* Long drenched wet hair cascading down shoulders */}
          <path
            d={`M -26 -36 C -34 -6, ${-38 + selendangWave1 * 0.2} 34, ${-30 + selendangWave1 * 0.25} 74
                L ${30 + selendangWave2 * 0.25} 74
                C ${38 + selendangWave2 * 0.2} 34, 34 -6, 26 -36
                C 24 -64, -24 -64, -26 -36 Z`}
            fill={INK_FRONT}
          />
          {/* Subtle Javanese konde bun outline behind wet loose strands */}
          <ellipse cx={0} cy={-50} rx={16} ry={13} fill={INK_FRONT} />

          {/* Smooth pale-gray BLANK FACELESS OVAL (tanpa mata, tanpa hidung, tanpa mulut) revealed on turn/rise */}
          {headTurnReveal > 0.05 && (
            <g opacity={headTurnReveal * 0.88 * lightsOutFactor}>
              <ellipse cx={0} cy={-24} rx={15} ry={22} fill="#ced9c5" />
              {/* Subtle vertical shading ONLY — completely featureless, NO eyes, NO mouth! */}
              <ellipse cx={-3} cy={-24} rx={12} ry={19} fill="#b2c2a8" opacity={0.45} />
              {/* Wet hair strands hanging over edges of the blank face */}
              <path d="M -15 -42 C -14 -24, -12 -10, -14 2" stroke={INK_FRONT} strokeWidth={3.2} fill="none" />
              <path d="M 14 -42 C 13 -22, 11 -8, 13 4" stroke={INK_FRONT} strokeWidth={3.2} fill="none" />
              <path d="M -8 -45 C -7 -34, -9 -26, -8 -18" stroke={INK_FRONT} strokeWidth={2.2} fill="none" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 8. CARETAKER RIG — Boarding House Caretaker (Sarung, Jacket, Brass Key)
 * ============================================================================ */
const PakSlametRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, lightsOutFactor }) => {
  const breathe = Math.sin(timeSec * 1.45) * 1.6;
  const isHandingKey = action === "hand-key";
  const armAngle = isHandingKey
    ? -64 + Math.sin(timeSec * 2.1) * 3.5
    : action === "warn-cane"
    ? -54 + Math.sin(timeSec * 2.0) * 5
    : -18;
  const keyShimmer = 0.65 + Math.sin(timeSec * 4.5) * 0.35;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Sarung & sandals lower silhouette */}
      <path d="M -24 -126 L -28 -8 L 24 -8 L 20 -126 Z" fill={INK_FRONT} />
      <path d="M -24 -10 L 6 -8 L 6 4 L -26 4 Z" fill={INK_BACK} />
      <path d="M -4 -10 L 26 -8 L 28 4 L -6 4 Z" fill={INK_FRONT} />

      {/* Back arm */}
      <path
        d="M -18 -196 C -28 -164, -26 -130, -20 -106 L -8 -108 C -14 -132, -14 -160, -6 -190 Z"
        fill={INK_BACK}
      />

      {/* Worn collared kos caretaker jacket */}
      <g transform="translate(0, -122) rotate(5)">
        <path
          d="M -25 -90 C -30 -58, -28 -22, -23 8 L 23 8 C 28 -26, 26 -62, 18 -90 C 8 -98, -14 -98, -25 -90 Z"
          fill={INK_FRONT}
        />
        <path d="M -16 -92 L -25 -80 L -9 -78 Z" fill={INK_FRONT} />

        {/* Head with thin mustache profile & short hair / worn peci */}
        <g transform={`translate(4, -96) rotate(${(Math.sin(timeSec * 1.1) * 2.2 + 2).toFixed(1)})`}>
          <rect x={-8} y={-10} width={15} height={18} rx={4} fill={INK_FRONT} />
          <path
            d="M -16 -24 C -18 -38, -6 -48, 8 -46 C 19 -44, 23 -34, 21 -25 C 25 -21, 25 -18, 20 -16 C 23 -13, 22 -10, 18 -10 C 17 -6, 12 -4, 6 -5 C -2 -5, -10 -7, -15 -14 Z"
            fill={INK_FRONT}
          />
          <path
            d="M -19 -36 L -17 -53 C -5 -57, 11 -56, 20 -51 L 20 -36 C 9 -39, -7 -39, -19 -36 Z"
            fill={INK_FRONT}
          />
        </g>

        {/* Front arm extending cold brass key */}
        <g transform={`translate(4, -78) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -8 0 C -9 18, -8 34, -6 46 L 8 46 C 10 34, 10 16, 8 0 Z" fill={INK_FRONT} />
          <g transform="translate(2, 44) rotate(-26)">
            <path d="M -6 0 L -5 38 L 6 38 L 7 0 Z" fill={INK_FRONT} />
            <ellipse cx={2} cy={41} rx={7} ry={6} fill={INK_FRONT} />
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
 * 9. IBU WARUNG RIG — Purwokerto Utara Morning Warung Owner
 * ============================================================================ */
const IbuWarungRig: React.FC<{
  action: ActorAction;
  timeSec: number;
}> = ({ action, timeSec }) => {
  const breathe = Math.sin(timeSec * 1.5) * 1.4;
  const isPointing = action === "point-frame" || action === "point-wall";
  const armAngle = isPointing ? -104 + Math.sin(timeSec * 1.8) * 2.5 : -16;

  return (
    <g transform={`translate(0, ${(-breathe).toFixed(1)})`}>
      {/* Long Javanese daster / kain skirt */}
      <path d="M -26 -130 C -30 -80, -34 -34, -32 4 L 30 4 C 32 -36, 28 -82, 24 -130 Z" fill={INK_FRONT} />
      {/* Upper torso with draped headscarf shawl */}
      <g transform="translate(0, -124)">
        <path
          d="M -24 -78 C -28 -50, -26 -20, -24 6 L 24 6 C 26 -22, 28 -52, 22 -78 C 12 -86, -12 -86, -24 -78 Z"
          fill={INK_FRONT}
        />
        {/* Far arm */}
        <path
          d="M -20 -72 C -32 -48, -30 -24, -22 -4 L -12 -6 C -18 -24, -18 -46, -10 -66 Z"
          fill={INK_BACK}
        />
        {/* Head with draped Javanese kerudung / headscarf */}
        <g transform={`translate(2, -84) rotate(${(Math.sin(timeSec * 1.2) * 2).toFixed(1)})`}>
          <path
            d="M -22 -24 C -24 -44, -10 -54, 6 -52 C 18 -50, 23 -38, 21 -26 C 24 -22, 24 -18, 19 -16 C 18 -10, 14 -4, 8 -2 C 16 4, 24 10, 26 22 L -26 22 C -26 4, -24 -8, -22 -24 Z"
            fill={INK_FRONT}
          />
        </g>
        {/* Front arm pointing toward abandoned kos house */}
        <g transform={`translate(4, -68) rotate(${armAngle.toFixed(1)})`}>
          <path d="M -7 0 L -6 40 L 7 40 L 8 0 Z" fill={INK_FRONT} />
          <g transform="translate(1, 38) rotate(-14)">
            <path d="M -5 0 L -4 36 L 5 36 L 6 0 Z" fill={INK_FRONT} />
            <ellipse cx={1} cy={38} rx={6} ry={5} fill={INK_FRONT} />
          </g>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 10. SOSOK JENDELA RIG — Drenched River Entity Clinging Outside 2nd-Floor Glass
 * ============================================================================ */
const SosokJendelaRig: React.FC<{
  action: ActorAction;
  timeSec: number;
  progress: number;
  lightsOutFactor: number;
}> = ({ action, timeSec, progress, lightsOutFactor }) => {
  const emerge = Math.min(1, Math.max(0, (progress - 0.08) / 0.55));
  const sway = Math.sin(timeSec * 1.4) * 4.5;
  const tapCycle = action === "tap-glass" ? Math.pow(Math.max(0, Math.sin(timeSec * 5.2)), 6) * 8 : 0;
  const drip1 = (timeSec * 110) % 190;
  const drip2 = (timeSec * 92 + 65) % 190;
  const drip3 = (timeSec * 124 + 125) % 190;

  return (
    <g opacity={(0.22 + emerge * 0.72) * lightsOutFactor} transform={`translate(${sway.toFixed(1)}, ${((1 - emerge) * 28).toFixed(1)})`}>
      {/* Gaunt hunched shoulders peeking up from outside window sill */}
      <path
        d="M -62 24 C -68 -34, -52 -88, -22 -106 L 26 -106 C 56 -88, 66 -32, 60 24 Z"
        fill="#040708"
      />
      {/* Left skeletal clawed hand gripping window edge lower */}
      <g transform={`translate(-68, ${(-44 + tapCycle * 0.3).toFixed(1)}) rotate(-12)`}>
        <path d="M 14 48 C 2 24, -4 6, 2 -10 L 14 -6 C 10 8, 16 24, 28 44 Z" fill="#050809" />
        <path d="M -8 -28 Q -4 -18 -2 -6 M 0 -34 Q 3 -20 4 -8 M 9 -32 Q 10 -20 9 -8 M 17 -26 Q 16 -16 14 -6" stroke="#060b0c" strokeWidth={3.6} strokeLinecap="round" fill="none" />
      </g>
      {/* Right gaunt hand raised higher tapping slowly on rain-streaked glass */}
      <g transform={`translate(58, ${(-92 - tapCycle).toFixed(1)}) rotate(10)`}>
        <path d="M -12 52 C -2 28, 4 10, -2 -10 L -14 -6 C -10 10, -14 28, -26 48 Z" fill="#050809" />
        <path d="M -12 -26 Q -10 -16 -8 -6 M -4 -34 Q -3 -20 -2 -8 M 5 -32 Q 4 -18 3 -8 M 13 -24 Q 10 -14 8 -6" stroke="#060b0c" strokeWidth={3.6} strokeLinecap="round" fill="none" />
      </g>
      {/* Tilted drenched pale sunken face pressed eerily close to glass pane */}
      <g transform={`translate(-4, -142) rotate(${(-7 + Math.sin(timeSec * 0.9) * 3.5).toFixed(1)})`}>
        {/* Wet matted hair silhouette cascading down */}
        <path
          d="M -34 -18 C -42 18, -38 56, -28 82 L 32 82 C 40 54, 42 18, 34 -18 C 30 -54, -30 -54, -34 -18 Z"
          fill="#040708"
        />
        {/* Pale drowned visage glowing dimly behind wet glass */}
        <ellipse cx={0} cy={-8} rx={22} ry={30} fill="#b6c8c3" opacity={0.58 * emerge} />
        <ellipse cx={-2} cy={-5} rx={17} ry={24} fill="#889e99" opacity={0.34 * emerge} />
        {/* Deep shadowy hollow eyes & faint slack parted mouth */}
        <ellipse cx={-8.5} cy={-13} rx={5.2} ry={3.8} fill="#060a0b" opacity={0.9 * emerge} />
        <ellipse cx={8.5} cy={-13} rx={5.2} ry={3.8} fill="#060a0b" opacity={0.9 * emerge} />
        <ellipse cx={0} cy={10} rx={5} ry={3.2} fill="#060a0b" opacity={0.74 * emerge} />
        {/* Wet dripping strands across forehead */}
        <path d="M -17 -36 C -15 -14, -14 -2, -17 16" stroke="#040708" strokeWidth={3.4} fill="none" />
        <path d="M 16 -36 C 14 -14, 15 -2, 17 16" stroke="#040708" strokeWidth={3.4} fill="none" />
        <path d="M -4 -38 C -3 -22, -6 -12, -4 -2" stroke="#040708" strokeWidth={2.3} fill="none" />
      </g>
      {/* River water droplets dripping continuously down glass */}
      <g fill="rgba(194, 224, 218, 0.42)">
        <ellipse cx={-26} cy={-90 + drip1} rx={2.1} ry={6.5} />
        <ellipse cx={16} cy={-105 + drip2} rx={1.9} ry={6} />
        <ellipse cx={40} cy={-80 + drip3} rx={2.2} ry={7} />
      </g>
    </g>
  );
};
