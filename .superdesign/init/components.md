# Shared UI Components — AyuAllopia Prakrthi

Framework: **React 19.2.8 + Next.js 16.3.1 (App Router) + Tailwind CSS v4 + Framer Motion + Lucide React**.

---

## `TridoshaMandala`
- **File:** `frontend/src/components/TridoshaMandala.tsx`
- **Description:** Animated botanical-geometric SVG ternary compass & mandala visualizing Vata, Pitta, and Kapha elemental balance with a live barycentric marker.
- **Props:** `vata: number`, `pitta: number`, `kapha: number`, `size?: number` (default `290`), `centerLabel?: string`, `subLabel?: string`

```tsx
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

  const vPt = { x: cx, y: cy - R };
  const pPt = { x: cx + R * Math.cos(Math.PI / 6), y: cy + R * Math.sin(Math.PI / 6) };
  const kPt = { x: cx - R * Math.cos(Math.PI / 6), y: cy + R * Math.sin(Math.PI / 6) };

  const sum = vata + pitta + kapha || 100;
  const wv = vata / sum;
  const wp = pitta / sum;
  const wk = kapha / sum;

  const markerX = wv * vPt.x + wp * pPt.x + wk * kPt.x;
  const markerY = wv * vPt.y + wp * pPt.y + wk * kPt.y;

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
    <div className="relative inline-flex flex-col items-center justify-center select-none">
      <svg width={size} height={size} viewBox="0 0 300 300" className="overflow-visible">
        <defs>
          <radialGradient id="mandalaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C58B2A" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#143A2E" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#143A2E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="polyFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4A689A" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#D1582A" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#1E7A5F" stopOpacity="0.34" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={126} fill="url(#mandalaGlow)" />
        {[104, 72, 40].map((rad, i) => (
          <circle
            key={rad}
            cx={cx}
            cy={cy}
            r={rad}
            fill="none"
            stroke="#143A2E"
            strokeOpacity={i === 0 ? 0.16 : 0.1}
            strokeDasharray={i === 1 ? "3 4" : undefined}
            strokeWidth={i === 0 ? 1.2 : 0.9}
          />
        ))}
        <polygon points={`${vPt.x},${vPt.y} ${pPt.x},${pPt.y} ${kPt.x},${kPt.y}`} fill="none" stroke="#143A2E" strokeOpacity="0.22" strokeWidth="1.2" />
        {[vPt, pPt, kPt].map((pt, i) => (
          <line key={i} x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke="#143A2E" strokeOpacity="0.14" strokeWidth="1" />
        ))}
        <motion.polygon initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1, points: polyPoints }} transition={{ duration: 0.8, ease: "easeOut" }} fill="url(#polyFill)" stroke="#143A2E" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx={vPt.x} cy={vPt.y} r="6.5" fill="#4A689A" stroke="#FAF7F2" strokeWidth="2" />
        <circle cx={pPt.x} cy={pPt.y} r="6.5" fill="#D1582A" stroke="#FAF7F2" strokeWidth="2" />
        <circle cx={kPt.x} cy={kPt.y} r="6.5" fill="#1E7A5F" stroke="#FAF7F2" strokeWidth="2" />
        <text x={vPt.x} y={vPt.y - 21} textAnchor="middle" className="fill-[#344C75] text-[11px] font-semibold">VATA · Air</text>
        <text x={vPt.x} y={vPt.y - 9} textAnchor="middle" className="fill-ink-muted text-[10px] font-mono font-semibold">{vata.toFixed(1)}%</text>
        <text x={pPt.x + 8} y={pPt.y + 18} textAnchor="middle" className="fill-[#A7411A] text-[11px] font-semibold">PITTA · Fire</text>
        <text x={pPt.x + 8} y={pPt.y + 30} textAnchor="middle" className="fill-ink-muted text-[10px] font-mono font-semibold">{pitta.toFixed(1)}%</text>
        <text x={kPt.x - 8} y={kPt.y + 18} textAnchor="middle" className="fill-[#145C46] text-[11px] font-semibold">KAPHA · Earth</text>
        <text x={kPt.x - 8} y={kPt.y + 30} textAnchor="middle" className="fill-ink-muted text-[10px] font-mono font-semibold">{kapha.toFixed(1)}%</text>
        <motion.g animate={{ x: markerX, y: markerY }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
          <circle r="13" fill="#C58B2A" fillOpacity="0.22" />
          <circle r="6" fill="#C58B2A" stroke="#FAF7F2" strokeWidth="2" />
        </motion.g>
      </svg>
      {centerLabel && (
        <div className="mt-1 text-center">
          <div className="font-serif text-xl font-semibold text-forest">{centerLabel}</div>
          {subLabel && <div className="text-xs text-ink-muted mt-0.5">{subLabel}</div>}
        </div>
      )}
    </div>
  );
}
```

---

## Card Surface Primitives (CSS Utility Classes)
Defined in `frontend/src/app/globals.css`:
- `.atelier-card`: Translucent warm-white frosted glass card with subtle forest emerald hairline border and soft editorial drop shadow.
- `.atelier-card-warm`: Warm parchment-to-sand gradient card with subtle saffron gold border for featured clinical surfaces.
