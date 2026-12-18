import React from "react";
import { AspectMode, ForegroundFrameKind } from "./types";

interface ForegroundFrameProps {
  kind?: ForegroundFrameKind;
  parallaxOffsetX: number;
  timeSec: number;
  edgeColor?: string;
  /** Optional viewport aspect for subtle framing awareness (defaults to "16:9"). */
  aspect?: AspectMode;
}

/**
 * Near-plane silhouette occlusion frames (1.35x parallax) in canonical 1920x1080 SVG space.
 *
 * v2.0.1 architectural scale calibration:
 * - Standard adult rig = ~280 px at scale=1.0 (~170 cm).
 * - doorframe & door-crack share realistic human-scale interior door geometry:
 *   opening height = 740 px (lintel y=275, threshold y=1015), full door width = 430 px (ratio 1.72:1),
 *   doorknob / strike plate at y=670 (46.6% up from floor ≈ 98 cm waist height).
 * - Closed wall header above y=275 and floor/threshold below y=1015 eliminate the old v2.0.0
 *   "infinite skyscraper crack" bug in both 16:9 and 9:16 viewports.
 * - Recommended actor scale near doorway: 1.85–2.05 (70–79% of door height); midground: 1.50–1.75.
 */
export const ForegroundFrames: React.FC<ForegroundFrameProps> = ({
  kind = "none",
  parallaxOffsetX,
  timeSec,
  edgeColor = "#030504",
}) => {
  if (kind === "none") return null;
  const px = (-parallaxOffsetX * 0.55).toFixed(2);
  const sway = Math.sin(timeSec * 0.9) * 2.0;

  switch (kind) {
    case "foliage":
      /* Out-of-focus layered organic tropical/fern fronds (replaces flat ellipses) */
      return (
        <g transform={`translate(${px}, 0)`} filter="url(#v2-far-blur)" opacity={0.96}>
          {/* Left overhanging branch cluster */}
          <g transform={`translate(-140, -180) rotate(${sway.toFixed(2)})`} fill={edgeColor}>
            <path d="M 0,0 L 340,0 C 260,90 190,190 140,340 C 105,490 92,720 155,1480 L 0,1480 Z" />
            {/* Pointed sweeping fronds */}
            <path d="M 160,140 C 310,120 460,165 565,245 C 445,235 320,210 175,205 Z" />
            <path d="M 135,235 C 275,230 405,290 485,375 C 375,355 265,315 140,295 Z" />
            <path d="M 110,360 C 240,375 350,445 415,535 C 315,505 215,455 110,425 Z" />
            <path d="M 95,520 C 210,545 295,620 345,710 C 255,670 170,615 90,585 Z" />
            <path d="M 280,10 C 395,55 495,120 570,195 C 470,165 375,115 260,65 Z" />
            {/* Lower corner bush leaves */}
            <path d="M 60,1120 C 190,1010 315,965 420,975 C 325,1045 225,1120 110,1210 Z" />
            <path d="M 80,1220 C 225,1135 355,1105 470,1130 C 355,1195 240,1260 115,1340 Z" />
          </g>
          {/* Right overhanging branch cluster */}
          <g transform={`translate(2060, -180) scale(-1, 1) rotate(${(-sway * 0.85).toFixed(2)})`} fill={edgeColor}>
            <path d="M 0,0 L 320,0 C 245,95 180,205 132,360 C 98,520 88,740 150,1480 L 0,1480 Z" />
            <path d="M 150,160 C 295,140 440,185 535,265 C 420,255 300,225 165,220 Z" />
            <path d="M 125,270 C 260,268 380,328 455,415 C 350,392 248,350 128,330 Z" />
            <path d="M 105,415 C 225,432 325,498 385,585 C 292,555 200,505 102,478 Z" />
            <path d="M 90,585 C 195,612 275,682 320,765 C 238,728 160,675 86,645 Z" />
            <path d="M 260,12 C 370,62 465,128 535,202 C 440,172 350,122 242,70 Z" />
            <path d="M 65,1140 C 195,1035 315,992 415,1005 C 322,1072 225,1145 112,1230 Z" />
          </g>
        </g>
      );

    case "doorframe": {
      /* Realistic human-scale open interior wooden doorway (430x740 px, y: 275..1015) */
      const left = 745;
      const right = 1175;
      const top = 275;
      const bottom = 1015;
      const casing = 48;
      return (
        <g transform={`translate(${px}, 0)`}>
          {/* Surrounding dark interior wall + floor with doorway cutout */}
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d={`M -380,-420 H 2300 V 1620 H -380 Z M ${left},${top} H ${right} V ${bottom} H ${left} Z`}
          />
          {/* Subtle interior floor plane separation & wall baseboard */}
          <rect x="-380" y={bottom} width="2680" height="605" fill="#060908" opacity={0.92} />
          <line x1="-380" y1={bottom - 26} x2={left - casing} y2={bottom - 26} stroke="rgba(210,224,216,0.06)" strokeWidth="2" />
          <line x1={right + casing} y1={bottom - 26} x2="2300" y2={bottom - 26} stroke="rgba(210,224,216,0.06)" strokeWidth="2" />

          {/* Molded wooden door casing / architrave (kusen) */}
          <rect x={left - casing} y={top - casing} width={casing} height={bottom - top + casing} fill="#0e1311" />
          <rect x={right} y={top - casing} width={casing} height={bottom - top + casing} fill="#0e1311" />
          <rect x={left - casing} y={top - casing} width={right - left + casing * 2} height={casing} fill="#101614" />
          {/* Stepped header lintel cornice cap */}
          <rect x={left - casing - 14} y={top - casing - 16} width={right - left + casing * 2 + 28} height={18} rx="2" fill="#151c19" />
          {/* Outer casing bead line */}
          <path
            d={`M ${left - casing},${bottom} V ${top - casing} H ${right + casing} V ${bottom}`}
            fill="none"
            stroke="rgba(214,224,216,0.09)"
            strokeWidth="2"
          />
          {/* Inner molding groove & subtle lit jamb bevel */}
          <path
            d={`M ${left - 16},${bottom} V ${top - 16} H ${right + 16} V ${bottom}`}
            fill="none"
            stroke="rgba(0,0,0,0.65)"
            strokeWidth="3"
          />
          <path
            d={`M ${left},${bottom} V ${top} H ${right} V ${bottom}`}
            fill="none"
            stroke="rgba(226,220,202,0.16)"
            strokeWidth="3.5"
          />

          {/* Subtle recessed open door slab edge along left jamb */}
          <polygon points={`${left},${top} ${left + 22},${top + 10} ${left + 22},${bottom - 8} ${left},${bottom}`} fill="#0a0e0d" />
          <line x1={left + 22} y1={top + 10} x2={left + 22} y2={bottom - 8} stroke="rgba(226,220,202,0.1)" strokeWidth="1.5" />

          {/* Two hinge barrels on left jamb */}
          <rect x={left - 7} y={390} width="12" height="44" rx="2" fill="#1c201d" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <rect x={left - 7} y={855} width="12" height="44" rx="2" fill="#1c201d" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

          {/* Brass strike plate on right jamb at realistic waist height (y=670 ≈ 98 cm) */}
          <rect x={right - 3} y={648} width="8" height="44" rx="1.5" fill="#4f422c" opacity={0.75} />

          {/* Wooden threshold sill */}
          <rect x={left - casing} y={bottom} width={right - left + casing * 2} height="16" fill="#131917" />
          <line x1={left - casing} y1={bottom} x2={right + casing} y2={bottom} stroke="rgba(218,224,212,0.14)" strokeWidth="2" />
        </g>
      );
    }

    case "door-crack": {
      /* Realistic human-scale ajar wooden door (full door 430x740 px, y: 275..1015).
       * Hinged on left (x=710), balanced inside both 16:9 and 9:16 margins;
       * vertical peek gap sits at x=899..1140 (241 px wide, center x=1020). */
      const left = 710;
      const right = 1140;
      const top = 275;
      const bottom = 1015;
      const casing = 48;
      const leafEdgeX = 883;
      const edgeThick = 16;
      const leafTopY = top + 14;
      const leafBotY = bottom - 12;
      return (
        <g transform={`translate(${px}, 0)`}>
          {/* Surrounding dark wall + floor with closed lintel above y=275 & threshold below y=1015 */}
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d={`M -380,-420 H 2300 V 1620 H -380 Z M ${left},${top} H ${right} V ${bottom} H ${left} Z`}
          />
          <rect x="-380" y={bottom} width="2680" height="605" fill="#060908" opacity={0.92} />
          <line x1="-380" y1={bottom - 26} x2={left - casing} y2={bottom - 26} stroke="rgba(210,224,216,0.06)" strokeWidth="2" />
          <line x1={right + casing} y1={bottom - 26} x2="2300" y2={bottom - 26} stroke="rgba(210,224,216,0.06)" strokeWidth="2" />

          {/* Molded wooden casing / kusen */}
          <rect x={left - casing} y={top - casing} width={casing} height={bottom - top + casing} fill="#0e1311" />
          <rect x={right} y={top - casing} width={casing} height={bottom - top + casing} fill="#0e1311" />
          <rect x={left - casing} y={top - casing} width={right - left + casing * 2} height={casing} fill="#101614" />
          <rect x={left - casing - 14} y={top - casing - 16} width={right - left + casing * 2 + 28} height={18} rx="2" fill="#151c19" />
          <path
            d={`M ${left - casing},${bottom} V ${top - casing} H ${right + casing} V ${bottom}`}
            fill="none"
            stroke="rgba(214,224,216,0.09)"
            strokeWidth="2"
          />

          {/* Ajar wooden door leaf (front face angling slightly away into the room) */}
          <polygon
            points={`${left},${top} ${leafEdgeX},${leafTopY} ${leafEdgeX},${leafBotY} ${left},${bottom}`}
            fill="#0b0f0e"
          />
          {/* Subtle upper & lower recessed classic wood panels on the door slab */}
          <polygon
            points={`${left + 26},${top + 54} ${leafEdgeX - 24},${leafTopY + 54} ${leafEdgeX - 24},596 ${left + 26},594`}
            fill="#080b0a"
            stroke="rgba(215,222,212,0.07)"
            strokeWidth="2"
          />
          <polygon
            points={`${left + 26},694 ${leafEdgeX - 24},692 ${leafEdgeX - 24},${leafBotY - 58} ${left + 26},${bottom - 58}`}
            fill="#080b0a"
            stroke="rgba(215,222,212,0.07)"
            strokeWidth="2"
          />

          {/* Visible door edge thickness catching warm rim light from inside room */}
          <polygon
            points={`${leafEdgeX},${leafTopY} ${leafEdgeX + edgeThick},${leafTopY + 3} ${leafEdgeX + edgeThick},${leafBotY - 3} ${leafEdgeX},${leafBotY}`}
            fill="#151b18"
          />
          <line
            x1={leafEdgeX + edgeThick}
            y1={leafTopY + 3}
            x2={leafEdgeX + edgeThick}
            y2={leafBotY - 3}
            stroke="rgba(240,218,176,0.28)"
            strokeWidth="2.5"
          />

          {/* Realistic antique brass escutcheon plate & doorknob at waist height (y=670 ≈ 98 cm) */}
          <rect x={leafEdgeX - 30} y={626} width="16" height="82" rx="6" fill="#2a241a" stroke="rgba(220,192,138,0.24)" strokeWidth="1.2" />
          <circle cx={leafEdgeX - 22} cy={662} r="10.5" fill="#4e4029" stroke="rgba(242,214,160,0.42)" strokeWidth="1.5" />
          <circle cx={leafEdgeX - 19.5} cy={660} r="3.2" fill="rgba(255,232,184,0.35)" />
          {/* Tiny deadbolt latch on door edge */}
          <rect x={leafEdgeX + edgeThick - 1} y={656} width="5" height="14" rx="1.5" fill="#6b583a" />

          {/* Two hinges mounted on the LEFT hinged jamb */}
          <rect x={left - 7} y={390} width="12" height="44" rx="2" fill="#1c201d" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <rect x={left - 7} y={855} width="12" height="44" rx="2" fill="#1c201d" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

          {/* Right jamb lit bevel & matching brass strike plate */}
          <line x1={right} y1={top} x2={right} y2={bottom} stroke="rgba(226,220,202,0.16)" strokeWidth="3" />
          <line x1={left} y1={top} x2={right} y2={top} stroke="rgba(226,220,202,0.14)" strokeWidth="2.5" />
          <rect x={right - 3} y={648} width="8" height="44" rx="1.5" fill="#4f422c" opacity={0.75} />

          {/* Wooden threshold sill */}
          <rect x={left - casing} y={bottom} width={right - left + casing * 2} height="16" fill="#131917" />
          <line x1={left - casing} y1={bottom} x2={right + casing} y2={bottom} stroke="rgba(218,224,212,0.14)" strokeWidth="2" />
        </g>
      );
    }

    case "curtains": {
      /* Realistic draped curtains hung on a dark rod with header wall & floor sill */
      const billow = Math.sin(timeSec * 1.45) * 16;
      const rodY = 178;
      const sillY = 1005;
      return (
        <g transform={`translate(${px}, 0)`}>
          {/* Ceiling/wall header above curtain rod & floor strip below */}
          <rect x="-380" y="-420" width="2680" height={rodY + 420} fill={edgeColor} />
          <rect x="-380" y={sillY} width="2680" height="615" fill={edgeColor} />
          <line x1="-380" y1={sillY} x2="2300" y2={sillY} stroke="rgba(214,224,218,0.12)" strokeWidth="2" />

          {/* Left pleated billowing drape */}
          <path
            fill={edgeColor}
            opacity={0.96}
            d={`M -380,${rodY} L 635,${rodY} Q ${(550 + billow).toFixed(1)},430 ${(605 - billow * 0.6).toFixed(1)},710 Q ${(565 + billow * 0.7).toFixed(1)},890 618,${sillY} L -380,${sillY} Z`}
          />
          <path
            fill="rgba(210,226,220,0.055)"
            d={`M 635,${rodY} Q ${(580 + billow * 1.15).toFixed(1)},440 ${(635 - billow * 0.5).toFixed(1)},710 L 598,${sillY} L 560,${sillY} Z`}
          />
          <path
            fill="rgba(210,226,220,0.035)"
            d={`M 510,${rodY} Q ${(470 + billow * 0.8).toFixed(1)},460 ${(500 - billow * 0.4).toFixed(1)},730 L 478,${sillY} L 442,${sillY} Z`}
          />

          {/* Right pleated billowing drape */}
          <path
            fill={edgeColor}
            opacity={0.96}
            d={`M 2300,${rodY} L 1285,${rodY} Q ${(1370 - billow).toFixed(1)},440 ${(1315 + billow * 0.6).toFixed(1)},720 Q ${(1355 - billow * 0.7).toFixed(1)},900 1302,${sillY} L 2300,${sillY} Z`}
          />
          <path
            fill="rgba(210,226,220,0.055)"
            d={`M 1285,${rodY} Q ${(1340 - billow * 1.15).toFixed(1)},450 ${(1285 + billow * 0.5).toFixed(1)},720 L 1322,${sillY} L 1360,${sillY} Z`}
          />
          <path
            fill="rgba(210,226,220,0.035)"
            d={`M 1410,${rodY} Q ${(1450 - billow * 0.8).toFixed(1)},470 ${(1420 + billow * 0.4).toFixed(1)},740 L 1442,${sillY} L 1478,${sillY} Z`}
          />

          {/* Wrought-iron curtain rod & subtle rings */}
          <rect x="260" y={rodY - 8} width="1400" height="10" rx="4" fill="#171d1b" stroke="rgba(220,228,224,0.12)" strokeWidth="1" />
          {[460, 520, 580, 628, 1292, 1340, 1400, 1460].map((rx) => (
            <ellipse key={rx} cx={rx} cy={rodY - 2} rx="4" ry="8" fill="none" stroke="rgba(205,215,210,0.22)" strokeWidth="2.2" />
          ))}
        </g>
      );
    }

    case "window-bars": {
      const left = 340;
      const right = 1580;
      const top = 120;
      const bottom = 940;
      return (
        <g transform={`translate(${px}, 0)`}>
          {/* Outer wall cutout */}
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d={`M -380,-420 H 2300 V 1620 H -380 Z M ${left},${top} H ${right} V ${bottom} H ${left} Z`}
          />
          {/* Thick wooden/concrete window casing & sill */}
          <rect x={left - 34} y={top - 34} width={right - left + 68} height={34} fill="#0e1412" />
          <rect x={left - 34} y={top} width={34} height={bottom - top} fill="#0e1412" />
          <rect x={right} y={top} width={34} height={bottom - top} fill="#0e1412" />
          <rect x={left - 48} y={bottom} width={right - left + 96} height={32} rx="3" fill="#141b18" />
          <line x1={left - 48} y1={bottom} x2={right + 48} y2={bottom} stroke="rgba(220,228,224,0.18)" strokeWidth="2.5" />
          {/* Vertical iron security bars with faint specular rim */}
          {[546, 753, 960, 1167, 1374].map((bx) => (
            <g key={bx}>
              <rect x={bx - 9} y={top} width="18" height={bottom - top} fill={edgeColor} />
              <line x1={bx - 5} y1={top} x2={bx - 5} y2={bottom} stroke="rgba(225,235,230,0.12)" strokeWidth="2" />
            </g>
          ))}
          {/* Horizontal cross-bar with rivet pins */}
          <rect x={left} y={520} width={right - left} height="18" fill={edgeColor} />
          <line x1={left} y1={521} x2={right} y2={521} stroke="rgba(225,235,230,0.12)" strokeWidth="1.5" />
          {[546, 753, 960, 1167, 1374].map((bx) => (
            <circle key={`r-${bx}`} cx={bx} cy={529} r="3" fill="rgba(225,235,230,0.14)" />
          ))}
        </g>
      );
    }

    case "keyhole": {
      /* Fixed v2.0.1: single continuous non-overlapping keyhole cutout contour
       * (circle center (960, 445), r=140, neck angle 28 deg -> x=894.3 / 1025.7, y=568.6).
       * Eliminates the old evenodd dark sliver across the keyhole neck! */
      const keyholeContour =
        "M 894.3,568.6 A 140,140 0 1,1 1025.7,568.6 L 1084,894 Q 1085,904 1075,904 L 845,904 Q 835,904 836,894 Z";
      return (
        <g transform={`translate(${px}, 0)`}>
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d={`M -380,-420 H 2300 V 1620 H -380 Z ${keyholeContour}`}
          />
          {/* Subtle antique brass inner bevel matching the exact continuous keyhole contour */}
          <path d={keyholeContour} fill="none" stroke="rgba(208,176,118,0.22)" strokeWidth="6" strokeLinejoin="round" />
          <path d={keyholeContour} fill="none" stroke="rgba(0,0,0,0.75)" strokeWidth="2" />
          {/* Faint vintage escutcheon plate outline */}
          <ellipse cx="960" cy="605" rx="235" ry="375" fill="none" stroke="rgba(200,174,126,0.08)" strokeWidth="2.5" />
          <circle cx="960" cy="256" r="6" fill="rgba(200,174,126,0.1)" />
          <circle cx="960" cy="952" r="6" fill="rgba(200,174,126,0.1)" />
        </g>
      );
    }

    case "tunnel-arch": {
      const archInner = "M 540,1025 V 540 A 420,420 0 0,1 1380,540 V 1025 Z";
      return (
        <g transform={`translate(${px}, 0)`}>
          <path
            fill={edgeColor}
            fillRule="evenodd"
            d={`M -380,-420 H 2300 V 1620 H -380 Z ${archInner}`}
          />
          {/* Ground floor threshold */}
          <rect x="-380" y="1025" width="2680" height="595" fill="#050807" />
          {/* Thick recessed stone voussoir arch ring */}
          <path
            d="M 540,1025 V 540 A 420,420 0 0,1 1380,540 V 1025"
            fill="none"
            stroke="#131917"
            strokeWidth="36"
          />
          <path
            d="M 540,1025 V 540 A 420,420 0 0,1 1380,540 V 1025"
            fill="none"
            stroke="rgba(205,218,212,0.14)"
            strokeWidth="3"
          />
          {/* Subtle radial stone block joint ticks around the upper arch */}
          {[-75, -55, -35, -15, 5, 25, 45, 65].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const x1 = 960 + Math.cos(rad) * 420;
            const y1 = 540 + Math.sin(rad) * 420;
            const x2 = 960 + Math.cos(rad) * 458;
            const y2 = 540 + Math.sin(rad) * 458;
            return (
              <line
                key={deg}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke="rgba(0,0,0,0.65)"
                strokeWidth="3"
              />
            );
          })}
          {/* Subtle horizontal side masonry joints */}
          {[640, 745, 850, 955].map((my) => (
            <g key={my} stroke="rgba(0,0,0,0.58)" strokeWidth="2.5">
              <line x1="504" y1={my} x2="540" y2={my} />
              <line x1="1380" y1={my} x2="1416" y2={my} />
            </g>
          ))}
        </g>
      );
    }

    default:
      return null;
  }
};
