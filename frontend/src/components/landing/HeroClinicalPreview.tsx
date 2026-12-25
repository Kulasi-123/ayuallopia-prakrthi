"use client";

import { useState } from "react";
import {
  ArrowCounterClockwise,
  CheckCircle,
  CrosshairSimple,
  SlidersHorizontal,
} from "@phosphor-icons/react";

interface CaseProfile {
  id: string;
  label: string;
  doshaClass: string;
  confidenceScore: number;
  confidenceLabel: string;
  agreeCount: number;
  brierLocal: string;
  tridosha: { name: string; pct: number; fill: string }[];
  drivers: { trait: string; value: string; impact: string; weight: number }[];
  icdTags: string[];
}

const CASE_PROFILES: CaseProfile[] = [
  {
    id: "vata-pitta",
    label: "Vata Pitta",
    doshaClass: "Vata Pitta mix",
    confidenceScore: 0.91,
    confidenceLabel: "91% match",
    agreeCount: 5,
    brierLocal: "0.0498",
    tridosha: [
      { name: "Vata", pct: 44.2, fill: "#7C9CBF" },
      { name: "Pitta", pct: 38.6, fill: "#D4A359" },
      { name: "Kapha", pct: 17.2, fill: "#52B788" },
    ],
    drivers: [
      { trait: "Body weight", value: "Hard to gain", impact: "Vata", weight: 0.84 },
      { trait: "Appetite", value: "Strong and regular", impact: "Pitta", weight: 0.72 },
      { trait: "Skin feel", value: "Warm and dry", impact: "Mix", weight: 0.56 },
    ],
    icdTags: ["WHO guide", "Doctor reviewed"],
  },
  {
    id: "pitta-kapha",
    label: "Pitta Kapha",
    doshaClass: "Pitta Kapha mix",
    confidenceScore: 0.86,
    confidenceLabel: "86% match",
    agreeCount: 5,
    brierLocal: "0.0498",
    tridosha: [
      { name: "Vata", pct: 14.8, fill: "#7C9CBF" },
      { name: "Pitta", pct: 46.4, fill: "#D4A359" },
      { name: "Kapha", pct: 38.8, fill: "#52B788" },
    ],
    drivers: [
      { trait: "Body build", value: "Medium and sturdy", impact: "Kapha", weight: 0.92 },
      { trait: "Heat comfort", value: "Feels hot easily", impact: "Pitta", weight: 0.8 },
      { trait: "Digestion", value: "Strong and steady", impact: "Mix", weight: 0.54 },
    ],
    icdTags: ["WHO guide", "Rare mix check"],
  },
  {
    id: "vata-kapha",
    label: "Vata Kapha",
    doshaClass: "Vata Kapha mix",
    confidenceScore: 0.84,
    confidenceLabel: "84% match",
    agreeCount: 4,
    brierLocal: "0.0498",
    tridosha: [
      { name: "Vata", pct: 41.5, fill: "#7C9CBF" },
      { name: "Pitta", pct: 16.3, fill: "#D4A359" },
      { name: "Kapha", pct: 42.2, fill: "#52B788" },
    ],
    drivers: [
      { trait: "Cold comfort", value: "Prefers warmth", impact: "Mix", weight: 0.86 },
      { trait: "Sleep", value: "Light sleeper", impact: "Vata", weight: 0.66 },
      { trait: "Joints and skin", value: "Solid frame, dry skin", impact: "Kapha", weight: 0.6 },
    ],
    icdTags: ["WHO guide", "Doctor reviewed"],
  },
  {
    id: "kapha",
    label: "Pure Kapha",
    doshaClass: "Pure Kapha",
    confidenceScore: 0.94,
    confidenceLabel: "94% match",
    agreeCount: 5,
    brierLocal: "0.0498",
    tridosha: [
      { name: "Vata", pct: 11.4, fill: "#7C9CBF" },
      { name: "Pitta", pct: 19.2, fill: "#D4A359" },
      { name: "Kapha", pct: 69.4, fill: "#52B788" },
    ],
    drivers: [
      { trait: "Body frame", value: "Broad and solid", impact: "Kapha", weight: 1.0 },
      { trait: "Daily energy", value: "High and steady", impact: "Kapha", weight: 0.74 },
      { trait: "Sleep", value: "Deep and restful", impact: "Kapha", weight: 0.62 },
    ],
    icdTags: ["WHO guide", "Doctor reviewed"],
  },
];

const DIAL_RADIUS = 34;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;
const TICK_ANGLES = Array.from({ length: 24 }, (_, idx) => idx * 15);

/**
 * Compact precision calibration dial visualizing Tridosha proportions
 * and calibrated confidence lock using GPU composited transforms only.
 */
function CalibrationDial({ activeCase }: { activeCase: CaseProfile }) {
  let cumulativePct = 0;
  const segments = activeCase.tridosha.map((item) => {
    const startAngle = (cumulativePct / 100) * 360 - 90;
    const arcLen = (item.pct / 100) * DIAL_CIRCUMFERENCE;
    cumulativePct += item.pct;
    return {
      ...item,
      startAngle,
      dashArray: `${Math.max(4, arcLen - 3)} ${DIAL_CIRCUMFERENCE}`,
    };
  });

  // Calibrated needle sweeps across a 240 degree instrument arc based on confidence
  const needleAngle = -120 + activeCase.confidenceScore * 240;

  return (
    <div
      className="relative w-[88px] h-[88px] shrink-0 flex items-center justify-center rounded-lg bg-[#131209] border border-[#313131]"
      aria-label={`Calibrated confidence gauge at ${activeCase.confidenceLabel}`}
    >
      <svg viewBox="0 0 96 96" className="w-full h-full" role="img" aria-hidden="true">
        {/* Outer rotating watchmaker calibration ticks */}
        <g className="orbit-cw">
          {TICK_ANGLES.map((deg, idx) => {
            const isMajor = idx % 3 === 0;
            const rad = (deg * Math.PI) / 180;
            const r1 = isMajor ? 41 : 43;
            const r2 = 46;
            const x1 = 48 + r1 * Math.cos(rad);
            const y1 = 48 + r1 * Math.sin(rad);
            const x2 = 48 + r2 * Math.cos(rad);
            const y2 = 48 + r2 * Math.sin(rad);
            return (
              <line
                key={deg}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke={isMajor ? "#D4A359" : "#313131"}
                strokeOpacity={isMajor ? 0.7 : 0.9}
                strokeWidth={isMajor ? 1.2 : 0.8}
              />
            );
          })}
        </g>

        {/* Inner counter rotating dashed calibration reticle */}
        <g className="orbit-ccw">
          <circle
            cx="48"
            cy="48"
            r="26"
            fill="none"
            stroke="#313131"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        </g>

        {/* Base gauge track */}
        <circle
          cx="48"
          cy="48"
          r={DIAL_RADIUS}
          fill="none"
          stroke="#272727"
          strokeWidth="3.5"
        />

        {/* Proportional Tridosha calibrated arcs */}
        {segments.map((seg) => (
          <circle
            key={seg.name}
            cx="48"
            cy="48"
            r={DIAL_RADIUS}
            fill="none"
            stroke={seg.fill}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={seg.dashArray}
            style={{
              transformOrigin: "48px 48px",
              transform: `rotate(${seg.startAngle}deg)`,
              transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        ))}

        {/* Precision calibration indicator needle */}
        <g
          style={{
            transformOrigin: "48px 48px",
            transform: `rotate(${needleAngle}deg)`,
            transition: "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <line
            x1="48"
            y1="23"
            x2="48"
            y2="15"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="48" cy="14" r="1.8" fill="#D4A359" />
        </g>
      </svg>

      {/* Centered numeric confidence readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="title-5 text-[#FFFFFF] landing-mono">
          {Math.round(activeCase.confidenceScore * 100)}%
        </span>
        <span className="caption-5 text-[#D4A359] landing-mono">MATCH</span>
      </div>
    </div>
  );
}

export function HeroClinicalPreview() {
  const [selectedId, setSelectedId] = useState<string | null>("vata-pitta");
  const [calibrating, setCalibrating] = useState(false);

  const activeCase = CASE_PROFILES.find((item) => item.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    if (id === selectedId) return;
    setCalibrating(true);
    setSelectedId(id);
    window.setTimeout(() => {
      setCalibrating(false);
    }, 240);
  };

  return (
    <aside
      aria-label="Interactive calibrated diagnostic preview"
      className="w-full rounded-2xl bg-[#181818]/85 backdrop-blur-md border border-[#313131] p-2 flex flex-col gap-2"
    >
      {/* Instrument header bar — nested radius: 16px - 8px = 8px (rounded-lg) */}
      <div className="flex items-center justify-between gap-2 px-1 pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#131209] border border-[#313131] text-[#D4A359] shrink-0">
            <CrosshairSimple size={14} weight="bold" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="title-5 text-[#FFFFFF] truncate">Sample result preview</p>
            <div className="flex items-center gap-1">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  calibrating
                    ? "bg-[#D4A359]"
                    : activeCase
                      ? "bg-[#52B788] breath-node"
                      : "bg-[#737373]"
                }`}
                aria-hidden="true"
              />
              <span className="caption-5 text-[#A3A3A3] landing-mono truncate">
                {calibrating
                  ? "Checking results..."
                  : activeCase
                    ? "Live sample · 5 AI checks"
                    : "Ready · Pick a type"}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSelectedId(null)}
          disabled={selectedId === null}
          aria-label="Clear diagnostic preview"
          title="Clear view"
          className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          <ArrowCounterClockwise size={13} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Compact calibration profile switcher */}
      <div
        role="tablist"
        aria-label="Select sample constitutional profile"
        className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#1F1F1F] border border-[#313131]"
      >
        {CASE_PROFILES.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelect(item.id)}
              className={`landing-focus landing-press py-1 px-1 rounded button-xsm cursor-pointer truncate ${
                isSelected
                  ? "bg-[#FFFFFF] text-[#000000]"
                  : "bg-[#272727] text-[#D4D4D4] hover:bg-[#313131] hover:text-[#FFFFFF]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Empty state, Calibrating skeleton, or Active calibrating instrument readout */}
      {activeCase === null ? (
        <div className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-4 flex flex-col items-center text-center gap-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#D4A359]">
            <SlidersHorizontal size={15} weight="regular" aria-hidden="true" />
          </span>
          <p className="title-5 text-[#FFFFFF]">No sample selected</p>
          <p className="caption-5 text-[#A3A3A3]">
            Tap any body type above to see how AyuAllopia scores and explains a result.
          </p>
          <button
            type="button"
            onClick={() => handleSelect("vata-pitta")}
            className="landing-focus landing-press mt-1 py-1 px-3 rounded-md bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-xsm cursor-pointer"
          >
            Show Vata Pitta sample
          </button>
        </div>
      ) : calibrating ? (
        <div
          aria-busy="true"
          aria-label="Calibrating constitutional probabilities"
          className="flex flex-col gap-2"
        >
          <div className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex items-center gap-3">
            <div className="w-[88px] h-[88px] rounded-lg bg-[#272727] landing-skeleton shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 w-28 rounded bg-[#272727] landing-skeleton" />
              <div className="h-3 w-full rounded bg-[#272727] landing-skeleton" />
              <div className="h-3 w-full rounded bg-[#272727] landing-skeleton" />
              <div className="h-3 w-full rounded bg-[#272727] landing-skeleton" />
            </div>
          </div>
          <div className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex flex-col gap-1">
            <div className="h-5 w-full rounded bg-[#272727] landing-skeleton" />
            <div className="h-5 w-full rounded bg-[#272727] landing-skeleton" />
            <div className="h-5 w-full rounded bg-[#272727] landing-skeleton" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* Calibration dial + live Tridosha vernier meters */}
          <div className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex items-center gap-3">
            <CalibrationDial activeCase={activeCase} />

            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="title-4 text-[#FFFFFF] truncate">{activeCase.doshaClass}</p>
                <span className="inline-flex items-center gap-1 py-0.5 px-1.5 rounded bg-[#131209] border border-[#313131] caption-5 text-[#52B788] landing-mono shrink-0">
                  <CheckCircle size={11} weight="fill" aria-hidden="true" />
                  <span>{activeCase.agreeCount}/5</span>
                </span>
              </div>

              {/* 5 seed bagged consensus micro LEDs */}
              <div className="flex items-center justify-between gap-2">
                <span className="caption-5 text-[#A3A3A3] landing-mono">AI models agree</span>
                <div className="flex items-center gap-1" aria-label={`${activeCase.agreeCount} of 5 models agree`}>
                  {[1, 2, 3, 4, 5].map((seed) => {
                    const agreed = seed <= activeCase.agreeCount;
                    return (
                      <span
                        key={seed}
                        className={`w-2 h-1 rounded-full ${
                          agreed ? "bg-[#52B788]" : "bg-[#313131]"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Sleek inline Tridosha vernier meters */}
              <div className="flex flex-col gap-1">
                {activeCase.tridosha.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span className="w-10 caption-5 text-[#D4D4D4]">{d.name}</span>
                    <div className="flex-1 h-1 rounded-full bg-[#272727] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                        style={{
                          backgroundColor: d.fill,
                          transform: `scaleX(${Math.max(0.06, d.pct / 100)})`,
                        }}
                      />
                    </div>
                    <span className="w-10 text-right caption-5 text-[#A3A3A3] landing-mono">
                      {d.pct.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Compact Marginal SHAP calibration attribution bars */}
          <div className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 px-1 pb-1">
              <p className="caption-3 text-[#FFFFFF]">Why this result?</p>
              <span className="caption-5 text-[#A3A3A3] landing-mono">Top 3 reasons</span>
            </div>

            <ul className="flex flex-col gap-1">
              {activeCase.drivers.map((driver) => (
                <li
                  key={driver.trait}
                  className="py-1 px-2 rounded-md bg-[#181818] border border-[#313131] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="caption-4 text-[#FFFFFF] truncate">
                      {driver.trait}{" "}
                      <span className="text-[#A3A3A3]">· {driver.value}</span>
                    </span>
                    <span className="caption-5 text-[#D4A359] landing-mono shrink-0">
                      {driver.impact}
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#272727] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D4A359] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                      style={{ transform: `scaleX(${driver.weight})` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Grounded governance & calibration telemetry strip */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="caption-5 text-[#A3A3A3] landing-mono">Trusted Ayurvedic guide</span>
            <div className="flex items-center gap-1">
              {activeCase.icdTags.map((tag) => (
                <span
                  key={tag}
                  className="py-0.5 px-2 rounded bg-[#1F1F1F] border border-[#313131] caption-5 text-[#D4D4D4]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
