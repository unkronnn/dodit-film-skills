import React from "react";
import { MoodPalette, ParticleKind } from "./types";

const PARTICLES = Array.from({ length: 42 }, (_, i) => {
  const seed = (i + 3) * 9301 + 49297;
  return {
    id: i,
    rx: (seed * 37) % 2100,
    ry: (seed * 73) % 1300,
    r: 1.2 + ((seed * 19) % 28) / 10,
    speedX: (((seed * 11) % 26) - 13) * 1.4,
    speedY: 14 + ((seed * 23) % 28),
    phase: ((seed * 13) % 628) / 100,
  };
});

const RAIN_DROPS = Array.from({ length: 74 }, (_, i) => {
  const seed = (i + 7) * 4999 + 131;
  return {
    id: i,
    x: (seed * 29) % 2200,
    y: (seed * 61) % 1400,
    len: 30 + ((seed * 17) % 58),
    speed: 720 + ((seed * 13) % 480),
    opacity: 0.12 + ((seed * 7) % 22) / 100,
    width: i % 5 === 0 ? 1.8 : 1.05,
  };
});

const GLASS_DROPLETS = Array.from({ length: 34 }, (_, i) => {
  const seed = (i + 19) * 3571 + 911;
  return {
    id: i,
    x: ((seed * 41) % 1760) + 80,
    y: ((seed * 83) % 1160) - 80,
    r: 2.2 + ((seed * 11) % 34) / 10,
    slideSpeed: 8 + ((seed * 17) % 32),
    phase: (seed * 7) % 10,
  };
});

const MIST_BANKS = Array.from({ length: 7 }, (_, i) => {
  const seed = (i + 5) * 6133 + 271;
  return {
    id: i,
    baseX: (seed * 31) % 2200,
    cy: 720 + (i % 3) * 115 + ((seed * 7) % 40),
    rx: 420 + (seed % 340),
    ry: 95 + ((seed * 13) % 90),
    speed: (i % 2 === 0 ? 1 : -1) * (18 + (i * 5)),
    opacity: 0.12 + (i % 3) * 0.06,
  };
});

interface SvgVfxProps {
  palette: MoodPalette;
  timeSec: number;
  lightsOutFactor: number;
  mistDensity: number;
  rainIntensity: number;
  rainOnGlass: boolean;
  particles: ParticleKind;
  flashlightSweep: boolean;
  swingingLamp: boolean;
  godRaysIntensity: number;
  beamOriginX: number;
  flicker: number;
}

/**
 * Deterministic SVG volumetric VFX layer rendered inside HybridCinemaStage (zero Math.random).
 */
export const SvgAtmosphericVfx: React.FC<SvgVfxProps> = ({
  palette,
  timeSec,
  lightsOutFactor,
  mistDensity,
  rainIntensity,
  rainOnGlass,
  particles,
  flashlightSweep,
  swingingLamp,
  godRaysIntensity,
  beamOriginX,
  flicker,
}) => {
  const beamAngleDeg = -22 + Math.sin(timeSec * 1.15) * 28;
  const lampSwingDeg = Math.sin(timeSec * 1.65) * 11;
  const accent = palette.accent ?? "#f6d186";

  return (
    <g pointerEvents="none">
      {/* Diagonal Volumetric God-Rays */}
      {godRaysIntensity > 0.02 && (
        <g opacity={godRaysIntensity * 0.28 * lightsOutFactor * flicker}>
          <polygon points="180,-320 420,-320 980,1420 560,1420" fill="url(#v2-godray)" />
          <polygon points="560,-320 740,-320 1320,1420 980,1420" fill="url(#v2-godray)" opacity={0.68} />
          <polygon points="940,-320 1080,-320 1620,1420 1380,1420" fill="url(#v2-godray)" opacity={0.45} />
        </g>
      )}

      {/* Swinging Practical Pendant Lamp */}
      {swingingLamp && (
        <g transform={`translate(${beamOriginX}, -220) rotate(${lampSwingDeg.toFixed(2)})`}>
          <line x1="0" y1="0" x2="0" y2="390" stroke="#0b0c0c" strokeWidth="5" />
          <polygon points="-46,390 46,390 64,422 -64,422" fill="#0d0f0f" />
          <circle cx="0" cy="432" r="14" fill="#fff2cc" opacity={0.92 * lightsOutFactor * flicker} />
          <polygon
            points="-54,422 54,422 480,1560 -480,1560"
            fill="url(#v2-lamp-cone)"
            opacity={0.72 * lightsOutFactor * flicker}
          />
        </g>
      )}

      {/* Sweeping Volumetric Flashlight Beam */}
      {flashlightSweep && (
        <g transform={`translate(${beamOriginX}, 1060) rotate(${beamAngleDeg.toFixed(2)})`}>
          <polygon points="-28,0 28,0 360,-1380 -360,-1380" fill="url(#v2-flashlight-cone)" />
        </g>
      )}

      {/* Layered Multi-Bank Drifting Mist (7 overlapping soft banks, not 2 flat ovals) */}
      {mistDensity > 0.04 && (
        <g filter="url(#v2-mist-blur)">
          {MIST_BANKS.map((b) => {
            const span = 2600;
            const cx = ((((b.baseX + timeSec * b.speed) % span) + span) % span) - 340;
            return (
              <ellipse
                key={b.id}
                cx={cx}
                cy={b.cy}
                rx={b.rx}
                ry={b.ry}
                fill="url(#v2-mist-puff)"
                opacity={Math.min(1, b.opacity * 3.1 * mistDensity)}
              />
            );
          })}
        </g>
      )}

      {/* Falling Rain Streaks */}
      {rainIntensity > 0.04 && (
        <g stroke={palette.dust} strokeLinecap="round" opacity={rainIntensity * 0.68 * lightsOutFactor}>
          {RAIN_DROPS.map((drop) => {
            const yPos = ((drop.y + timeSec * drop.speed) % 1620) - 280;
            const xPos = drop.x - ((timeSec * drop.speed * 0.16) % 260);
            return (
              <line
                key={drop.id}
                x1={xPos}
                y1={yPos}
                x2={xPos - drop.len * 0.16}
                y2={yPos + drop.len}
                strokeWidth={drop.width}
                opacity={drop.opacity}
              />
            );
          })}
        </g>
      )}

      {/* Rain-on-Glass Condensation Trails */}
      {rainOnGlass && (
        <g opacity={0.48 * lightsOutFactor}>
          {GLASS_DROPLETS.map((d) => {
            const slide = ((d.y + (timeSec + d.phase) * d.slideSpeed) % 1420) - 180;
            const wobble = Math.sin(timeSec * 2.2 + d.phase) * 2.5;
            return (
              <g key={d.id}>
                <line
                  x1={d.x + wobble}
                  y1={slide - 38}
                  x2={d.x}
                  y2={slide}
                  stroke={palette.dust}
                  strokeWidth={Math.max(1, d.r * 0.35)}
                  strokeOpacity={0.26}
                  strokeLinecap="round"
                />
                <circle cx={d.x} cy={slide} r={d.r} fill={palette.dust} fillOpacity={0.34} />
                <circle cx={d.x - d.r * 0.3} cy={slide - d.r * 0.3} r={d.r * 0.28} fill="#ffffff" fillOpacity={0.55} />
              </g>
            );
          })}
        </g>
      )}

      {/* Floating Particles: Dust / Embers / Ash / Fireflies */}
      {particles !== "none" && (
        <g>
          {PARTICLES.map((m) => {
            const isFalling = particles === "ash";
            const isEmber = particles === "embers";
            const isFirefly = particles === "fireflies";
            const vy = isFalling ? m.speedY * 0.85 : isEmber ? -m.speedY * 2.1 : -m.speedY * 0.45;
            const vx = isEmber ? m.speedX * 1.8 : m.speedX * 0.8;
            const x = ((((m.rx + timeSec * vx + Math.sin(timeSec + m.phase) * 24) % 2140) + 2140) % 2140) - 110;
            const y = ((((m.ry + timeSec * vy) % 1480) + 1480) % 1480) - 220;
            const pulse = isFirefly
              ? Math.pow(0.5 + 0.5 * Math.sin(timeSec * 2.8 + m.phase * 2), 3)
              : 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 1.9 + m.phase));
            const color = isEmber ? "#ff9233" : isFirefly ? "#f6e58d" : isFalling ? "#c4c4c4" : palette.dust;
            const radius = isFirefly ? m.r * 1.35 : isEmber ? m.r * 0.95 : m.r;
            return (
              <g key={m.id} opacity={pulse * (isEmber || isFirefly ? 0.9 : 0.58 * lightsOutFactor)}>
                {(isEmber || isFirefly) && (
                  <circle cx={x} cy={y} r={radius * 3.2} fill={isEmber ? "#ff5500" : accent} opacity={0.22} />
                )}
                <circle cx={x} cy={y} r={radius} fill={color} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

interface ScreenPostFxProps {
  frame: number;
  timeSec: number;
  grainOpacity: number;
  scanlines: boolean;
  heartbeatIntensity: number;
  glitchStrength: number;
}

/**
 * Screen-space optical post-processing: procedural SVG film grain (shifts per frame),
 * VHS CRT scanlines, heartbeat crimson vignette throb, and chromatic glitch slices.
 */
export const ScreenPostFx: React.FC<ScreenPostFxProps> = ({
  frame,
  timeSec,
  grainOpacity,
  scanlines,
  heartbeatIntensity,
  glitchStrength,
}) => {
  // Double-thump cardiac envelope (~76 BPM)
  let beat = 0;
  if (heartbeatIntensity > 0.02) {
    const c = timeSec % 0.8;
    const b1 = c < 0.16 ? Math.sin((c / 0.16) * Math.PI) : 0;
    const b2 = c > 0.22 && c < 0.36 ? Math.sin(((c - 0.22) / 0.14) * Math.PI) * 0.72 : 0;
    beat = Math.max(b1, b2) * heartbeatIntensity;
  }

  return (
    <>
      {/* Heartbeat Suspense Vignette */}
      {beat > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 72% 70% at 50% 50%, rgba(0,0,0,0) 48%, rgba(120,10,18,0.68) 100%)",
            opacity: beat * 0.85,
          }}
        />
      )}

      {/* Chromatic Aberration & Glitch Slice Pulse */}
      {glitchStrength > 0.05 && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(255, 30, 60, 0.20)",
              transform: `translateX(${(Math.sin(frame * 17) * 14 * glitchStrength).toFixed(1)}px)`,
              mixBlendMode: "screen",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(40, 220, 255, 0.20)",
              transform: `translateX(${(-Math.cos(frame * 19) * 14 * glitchStrength).toFixed(1)}px)`,
              mixBlendMode: "screen",
            }}
          />
          {[18, 44, 67, 83].map((topPct, i) => (
            <div
              key={topPct}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${(topPct + ((frame * (i + 3)) % 9)) % 95}%`,
                height: 6 + (i % 3) * 10,
                backgroundColor: i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.48)",
                opacity: glitchStrength,
              }}
            />
          ))}
        </div>
      )}

      {/* VHS CRT Scanlines */}
      {scanlines && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage:
              "repeating-linear-gradient(to bottom, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)",
            opacity: 0.65,
          }}
        />
      )}

      {/* Deterministic Animated Film Grain */}
      {grainOpacity > 0.01 && (
        <svg
          width="100%"
          height="100%"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: grainOpacity,
            mixBlendMode: "overlay",
          }}
        >
          <filter id={`v2-grain-${frame % 12}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves={2}
              seed={(frame % 12) + 1}
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter={`url(#v2-grain-${frame % 12})`} />
        </svg>
      )}
    </>
  );
};
