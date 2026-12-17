import React from "react";
import { ForegroundFrameKind } from "./types";

interface ForegroundFrameProps {
  kind?: ForegroundFrameKind;
  parallaxOffsetX: number;
  timeSec: number;
  edgeColor?: string;
}

/**
 * Near-plane silhouette occlusion frames (1.35x parallax) that instantly add 2.5D depth
 * and break up flat centered framing across both 16:9 and 9:16 viewports.
 * Rendered inside canonical 1920x1080 SVG space.
 */
export const ForegroundFrames: React.FC<ForegroundFrameProps> = ({
  kind = "none",
  parallaxOffsetX,
  timeSec,
  edgeColor = "#030504",
}) => {
  if (kind === "none") return null;
  const px = (-parallaxOffsetX * 0.55).toFixed(2);
  const sway = Math.sin(timeSec * 0.9) * 2.2;

  switch (kind) {
    case "foliage":
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor} opacity={0.96}>
          <g transform={`translate(-180, -240) rotate(${sway.toFixed(2)})`}>
            <path d="M 0,0 L 520,0 C 460,120 350,190 270,320 C 310,360 220,480 150,590 C 120,760 80,980 190,1420 L 0,1420 Z" />
            <ellipse cx="420" cy="140" rx="135" ry="44" transform="rotate(24 420 140)" />
            <ellipse cx="320" cy="280" rx="120" ry="38" transform="rotate(32 320 280)" />
            <ellipse cx="210" cy="440" rx="105" ry="32" transform="rotate(18 210 440)" />
          </g>
          <g transform={`translate(2100, -240) scale(-1, 1) rotate(${(-sway * 0.85).toFixed(2)})`}>
            <path d="M 0,0 L 490,0 C 420,140 310,220 240,360 C 190,540 130,780 175,1420 L 0,1420 Z" />
            <ellipse cx="390" cy="170" rx="125" ry="40" transform="rotate(20 390 170)" />
            <ellipse cx="270" cy="340" rx="110" ry="34" transform="rotate(28 270 340)" />
          </g>
        </g>
      );

    case "doorframe":
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor}>
          <rect x="-320" y="-360" width="840" height="1900" />
          <rect x="1400" y="-360" width="840" height="1900" />
          <rect x="-320" y="-360" width="2560" height="440" />
          {/* Subtle wood trim bevel */}
          <line x1="520" y1="80" x2="520" y2="1540" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
          <line x1="1400" y1="80" x2="1400" y2="1540" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
        </g>
      );

    case "door-crack":
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor}>
          {/* Heavy left door slab slightly angled open */}
          <polygon points="-320,-360 770,-360 725,1540 -320,1540" />
          {/* Right door jamb */}
          <rect x="1165" y="-360" width="1080" height="1900" />
          <line x1="770" y1="-360" x2="725" y2="1540" stroke="rgba(255,220,165,0.16)" strokeWidth="5" />
          {/* Brass hinge hint */}
          <rect x="1152" y="340" width="18" height="72" rx="3" fill="#1a1814" />
          <rect x="1152" y="760" width="18" height="72" rx="3" fill="#1a1814" />
        </g>
      );

    case "curtains": {
      const billow = Math.sin(timeSec * 1.45) * 18;
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor} opacity={0.94}>
          <path
            d={`M -320,-360 L 620,-360 Q ${(520 + billow).toFixed(1)},280 ${(585 - billow * 0.6).toFixed(1)},720 Q ${(540 + billow * 0.8).toFixed(1)},1140 600,1540 L -320,1540 Z`}
          />
          <path
            d={`M 2240,-360 L 1300,-360 Q ${(1400 - billow).toFixed(1)},300 ${(1335 + billow * 0.6).toFixed(1)},740 Q ${(1380 - billow * 0.7).toFixed(1)},1140 1320,1540 L 2240,1540 Z`}
          />
          {/* Draped sheer inner edges */}
          <path
            d={`M 620,-360 Q ${(565 + billow * 1.2).toFixed(1)},300 ${(630 - billow * 0.5).toFixed(1)},720 L 580,1540 L 540,1540 Z`}
            fill="rgba(210,225,220,0.06)"
          />
          <path
            d={`M 1300,-360 Q ${(1355 - billow * 1.2).toFixed(1)},300 ${(1290 + billow * 0.5).toFixed(1)},740 L 1340,1540 L 1380,1540 Z`}
            fill="rgba(210,225,220,0.06)"
          />
        </g>
      );
    }

    case "window-bars":
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor}>
          {/* Outer frame */}
          <rect x="-320" y="-360" width="600" height="1900" />
          <rect x="1640" y="-360" width="600" height="1900" />
          <rect x="-320" y="-360" width="2560" height="390" />
          <rect x="-320" y="990" width="2560" height="560" />
          {/* Vertical iron security bars */}
          {[480, 720, 960, 1200, 1440].map((bx) => (
            <g key={bx}>
              <rect x={bx - 10} y="30" width="20" height="960" />
              <line x1={bx - 6} y1="30" x2={bx - 6} y2="990" stroke="rgba(255,255,255,0.09)" strokeWidth="2" />
            </g>
          ))}
          <rect x="280" y="510" width="1360" height="18" />
        </g>
      );

    case "keyhole":
      return (
        <g transform={`translate(${px}, 0)`}>
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d="M -320,-360 H 2240 V 1540 H -320 Z M 960,290 A 165,165 0 1,0 960,620 A 165,165 0 1,0 960,290 Z M 878,560 L 1042,560 L 1110,980 L 810,980 Z"
          />
          <circle cx="960" cy="455" r="170" fill="none" stroke="rgba(214,176,112,0.16)" strokeWidth="8" />
        </g>
      );

    case "tunnel-arch":
      return (
        <g transform={`translate(${px}, 0)`} fill={edgeColor}>
          <path
            fillRule="evenodd"
            d="M -320,-360 H 2240 V 1540 H -320 Z M 500,1540 V 520 A 460,460 0 0,1 1420,520 V 1540 Z"
          />
        </g>
      );

    default:
      return null;
  }
};
