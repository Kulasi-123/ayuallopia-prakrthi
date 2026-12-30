"use client";

import { motion } from "framer-motion";

interface TridoshaMandalaProps {
  vata: number;
  pitta: number;
  kapha: number;
  size?: number;
  centerLabel?: string;
  subLabel?: string;
}

const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15);

/**
 * Dark-mode Obsidian & Brass Ternary Compass & Mandala visualizing exact Tridosha balance.
 * Vertices: Top = Vata (Air/Ether), Bottom-Right = Pitta (Fire/Water), Bottom-Left = Kapha (Earth/Water).
 */
export function TridoshaMandala({
  vata,
  pitta,
  kapha,
  size = 290,
  centerLabel,
  subLabel,
}: TridoshaMandalaProps) {
  const cx = 150;
  const cy = 152;
  const R = 104;

  // Equilateral triangle vertices (angles: -90°, 30°, 150°)
  const vPt = { x: cx, y: cy - R };
  const pPt = { x: cx + R * Math.cos(Math.PI / 6), y: cy + R * Math.sin(Math.PI / 6) };
  const kPt = { x: cx - R * Math.cos(Math.PI / 6), y: cy + R * Math.sin(Math.PI / 6) };

  const sum = vata + pitta + kapha || 100;
  const wv = vata / sum;
  const wp = pitta / sum;
  const wk = kapha / sum;

  // Barycentric marker coordinates inside the Tridosha triangle
  const markerX = wv * vPt.x + wp * pPt.x + wk * kPt.x;
  const markerY = wv * vPt.y + wp * pPt.y + wk * kPt.y;

  // Radar polygon points scaled along each vertex axis (min radius 22% for clean geometry)
  const scaleAlong = (pt: { x: number; y: number }, weight: number) => {
    const f = 0.22 + 0.78 * Math.min(1, weight * 1.15);
    return {
      x: cx + (pt.x - cx) * f,
      y: cy + (pt.y - cy) * f,
    };
  };
  const rV = scaleAlong(vPt, wv);
  const rP = scaleAlong(pPt, wp);
  const rK = scaleAlong(kPt, wk);
  const polyPoints = `${rV.x.toFixed(1)},${rV.y.toFixed(1)} ${rP.x.toFixed(1)},${rP.y.toFixed(1)} ${rK.x.toFixed(1)},${rK.y.toFixed(1)}`;

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none w-full mx-auto"
      style={{ maxWidth: size }}
    >
      <svg
        viewBox="-16 -8 332 316"
        className="w-full h-auto block"
        role="img"
        aria-label={`Tridosha balance mandala: Vata ${vata}%, Pitta ${pitta}%, Kapha ${kapha}%`}
      >
        <defs>
          <radialGradient id="obsidianMandalaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4A359" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#52B788" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="obsidianPolyFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C9CBF" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#D4A359" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#52B788" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Ambient Obsidian Glow */}
        <circle cx={cx} cy={cy} r={126} fill="url(#obsidianMandalaGlow)" />

        {/* Subtle Watchmaker Calibration Ticks */}
        <g>
          {COMPASS_TICKS.map((deg, idx) => {
            const isMajor = idx % 3 === 0;
            const rad = (deg * Math.PI) / 180;
            const r1 = isMajor ? 108 : 111;
            const r2 = 116;
            return (
              <line
                key={deg}
                x1={(cx + r1 * Math.cos(rad)).toFixed(1)}
                y1={(cy + r1 * Math.sin(rad)).toFixed(1)}
                x2={(cx + r2 * Math.cos(rad)).toFixed(1)}
                y2={(cy + r2 * Math.sin(rad)).toFixed(1)}
                stroke={isMajor ? "#D4A359" : "#313131"}
                strokeOpacity={isMajor ? 0.65 : 0.85}
                strokeWidth={isMajor ? 1.2 : 0.8}
              />
            );
          })}
        </g>

        {/* Concentric Sacred Geometry Calibration Rings */}
        {[104, 72, 40].map((rad, i) => (
          <circle
            key={rad}
            cx={cx}
            cy={cy}
            r={rad}
            fill="none"
            stroke={i === 0 ? "#D4A359" : "#313131"}
            strokeOpacity={i === 0 ? 0.32 : 0.9}
            strokeDasharray={i === 1 ? "3 4" : undefined}
            strokeWidth={i === 0 ? 1.2 : 0.9}
          />
        ))}

        {/* Outer Tridosha Triangle */}
        <polygon
          points={`${vPt.x},${vPt.y} ${pPt.x},${pPt.y} ${kPt.x},${kPt.y}`}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />

        {/* Axis Spokes */}
        {[vPt, pPt, kPt].map((pt, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={pt.x}
            y2={pt.y}
            stroke="#313131"
            strokeWidth="1"
          />
        ))}

        {/* Dual-Dosha Midpoint Guides */}
        <text
          x={(vPt.x + pPt.x) / 2 + 12}
          y={(vPt.y + pPt.y) / 2 - 2}
          textAnchor="start"
          className="fill-[#737373] text-[9px] landing-mono uppercase tracking-wider"
        >
          V·P
        </text>
        <text
          x={(vPt.x + kPt.x) / 2 - 12}
          y={(vPt.y + kPt.y) / 2 - 2}
          textAnchor="end"
          className="fill-[#737373] text-[9px] landing-mono uppercase tracking-wider"
        >
          V·K
        </text>
        <text
          x={(pPt.x + kPt.x) / 2}
          y={pPt.y + 16}
          textAnchor="middle"
          className="fill-[#737373] text-[9px] landing-mono uppercase tracking-wider"
        >
          P·K
        </text>

        {/* Animated Constitutional Area Polygon */}
        <motion.polygon
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1, points: polyPoints }}
          transition={{ duration: 1.05, ease: [0.25, 0.46, 0.45, 0.94] }}
          fill="url(#obsidianPolyFill)"
          stroke="#D4A359"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* Vertex Nodes */}
        <circle cx={vPt.x} cy={vPt.y} r="6.5" fill="#7C9CBF" stroke="#000000" strokeWidth="2" />
        <circle cx={pPt.x} cy={pPt.y} r="6.5" fill="#D4A359" stroke="#000000" strokeWidth="2" />
        <circle cx={kPt.x} cy={kPt.y} r="6.5" fill="#52B788" stroke="#000000" strokeWidth="2" />

        {/* Vertex Labels */}
        <g>
          <text x={vPt.x} y={vPt.y - 22} textAnchor="middle" className="fill-[#7C9CBF] text-[11px] font-semibold">
            VATA · Air
          </text>
          <text x={vPt.x} y={vPt.y - 9} textAnchor="middle" className="fill-[#D4D4D4] text-[10px] landing-mono font-semibold">
            {vata.toFixed(1)}%
          </text>
        </g>

        <g>
          <text x={pPt.x + 8} y={pPt.y + 19} textAnchor="middle" className="fill-[#D4A359] text-[11px] font-semibold">
            PITTA · Fire
          </text>
          <text x={pPt.x + 8} y={pPt.y + 32} textAnchor="middle" className="fill-[#D4D4D4] text-[10px] landing-mono font-semibold">
            {pitta.toFixed(1)}%
          </text>
        </g>

        <g>
          <text x={kPt.x - 8} y={kPt.y + 19} textAnchor="middle" className="fill-[#52B788] text-[11px] font-semibold">
            KAPHA · Earth
          </text>
          <text x={kPt.x - 8} y={kPt.y + 32} textAnchor="middle" className="fill-[#D4D4D4] text-[10px] landing-mono font-semibold">
            {kapha.toFixed(1)}%
          </text>
        </g>

        {/* Barycentric Constitutional Focus Point */}
        <motion.g
          animate={{ x: markerX, y: markerY }}
          transition={{ type: "spring", stiffness: 65, damping: 20 }}
        >
          <circle r="14" fill="#D4A359" fillOpacity="0.2" />
          <circle r="6" fill="#D4A359" stroke="#FFFFFF" strokeWidth="1.8" />
        </motion.g>
      </svg>

      {centerLabel && (
        <div className="mt-2 text-center">
          <div className="title-2 text-[#FFFFFF]">{centerLabel}</div>
          {subLabel && <div className="caption-4 text-[#A3A3A3] mt-1">{subLabel}</div>}
        </div>
      )}
    </div>
  );
}
