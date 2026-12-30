"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ArrowsClockwise,
  CheckCircle,
  Clock,
  ClockCounterClockwise,
  FileText,
  Trash,
  TrendDown,
  TrendUp,
  UserCheck,
} from "@phosphor-icons/react";
import { api, type HistoryRecord, type TrendPayload } from "@/lib/api";

interface LongitudinalHistoryProps {
  onOpenReport?: (record: HistoryRecord) => void;
}

export function LongitudinalHistory({ onOpenReport }: LongitudinalHistoryProps) {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [codes, setCodes] = useState<{ patient_code: string; visit_count: number; last_visit: string }[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>("PT-DEMO-01");
  const [trend, setTrend] = useState<TrendPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(
    async (codeToFocus?: string) => {
      setLoading(true);
      try {
        const h = await api.history();
        setRecords(h.assessments);
        setCodes(h.patient_codes);
        const target =
          codeToFocus ||
          (h.patient_codes.some((c) => c.patient_code === selectedCode)
            ? selectedCode
            : h.patient_codes[0]?.patient_code || "");
        if (target) {
          setSelectedCode(target);
          const tr = await api.trend(target);
          setTrend(tr);
        } else {
          setTrend(null);
        }
      } catch {
        // handled gracefully
      } finally {
        setLoading(false);
      }
    },
    [selectedCode]
  );

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectCode = async (code: string) => {
    setSelectedCode(code);
    try {
      const tr = await api.trend(code);
      setTrend(tr);
    } catch {
      setTrend(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteHistory(id);
      await loadAll();
    } catch {
      // ignore
    }
  };

  // Build SVG polyline points for longitudinal Vata / Pitta / Kapha shift
  const chartW = 560;
  const chartH = 190;
  const padL = 36;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const visits = trend?.visits ?? [];
  const getX = (idx: number) =>
    visits.length <= 1 ? padL + innerW / 2 : padL + (idx / (visits.length - 1)) * innerW;
  const getY = (val: number) => padT + innerH - (Math.min(100, Math.max(0, val)) / 100) * innerH;

  const buildPath = (key: "vata_score" | "pitta_score" | "kapha_score") =>
    visits.map((v, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(v[key]).toFixed(1)}`).join(" ");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
            <ClockCounterClockwise size={14} weight="bold" aria-hidden="true" />
            <span>Zero PII longitudinal clinical registry</span>
          </div>
          <h1 className="heading-3 text-[#FFFFFF]">
            Longitudinal Vikriti tracker
          </h1>
          <p className="body-5 text-[#A3A3A3] max-w-2xl">
            Quantifies transient doshic progression or stabilization across sequential consultations using anonymized
            patient codes (PDPA 2022 &amp; UK GDPR compliant).
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadAll(selectedCode)}
          className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818] border border-[#313131] button-xsm text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] cursor-pointer self-start md:self-auto"
        >
          <ArrowsClockwise size={14} weight="bold" className={loading ? "animate-spin" : ""} aria-hidden="true" />
          <span>Refresh records</span>
        </button>
      </div>

      {/* Patient Code Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3] mr-1">
          Patient Codes:
        </span>
        {codes.map((c) => (
          <button
            key={c.patient_code}
            type="button"
            onClick={() => handleSelectCode(c.patient_code)}
            className={`landing-focus landing-press px-3 py-1.5 rounded-lg caption-4 landing-mono cursor-pointer border ${
              selectedCode === c.patient_code
                ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                : "bg-[#181818]/80 text-[#D4D4D4] border-[#313131] hover:border-[#D4A359]"
            }`}
          >
            {c.patient_code} ({c.visit_count} {c.visit_count === 1 ? "visit" : "visits"})
          </button>
        ))}
      </div>

      {/* Longitudinal Trend Chart Card */}
      {trend && visits.length > 0 && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 min-w-0 rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="heading-5 text-[#FFFFFF]">
                  Tridosha trajectory · <span className="landing-mono text-[#D4A359]">{trend.patient_code}</span>
                </h2>
                <p className="caption-4 text-[#A3A3A3] mt-0.5">
                  Sequential Vata, Pitta, and Kapha balance across {trend.visit_count} recorded consultation
                  {trend.visit_count !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-4 caption-4">
                <span className="flex items-center gap-1.5 text-[#7C9CBF]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7C9CBF]" /> Vata
                </span>
                <span className="flex items-center gap-1.5 text-[#D4A359]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4A359]" /> Pitta
                </span>
                <span className="flex items-center gap-1.5 text-[#52B788]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#52B788]" /> Kapha
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[440px] h-auto">
                {/* Horizontal gridlines */}
                {[0, 25, 50, 75, 100].map((tick) => {
                  const y = getY(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#313131"
                        strokeOpacity={tick === 0 ? 1 : 0.7}
                        strokeDasharray={tick === 0 ? undefined : "3 3"}
                      />
                      <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-[#A3A3A3] text-[9px] landing-mono">
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Lines */}
                {visits.length >= 2 && (
                  <>
                    <path d={buildPath("vata_score")} fill="none" stroke="#7C9CBF" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={buildPath("pitta_score")} fill="none" stroke="#D4A359" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={buildPath("kapha_score")} fill="none" stroke="#52B788" strokeWidth="2.5" strokeLinecap="round" />
                  </>
                )}

                {/* Points + X labels */}
                {visits.map((v, i) => {
                  const x = getX(i);
                  const dt = new Date(v.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
                  return (
                    <g key={v.id}>
                      <circle cx={x} cy={getY(v.vata_score)} r="4.5" fill="#7C9CBF" stroke="#000000" strokeWidth="1.5" />
                      <circle cx={x} cy={getY(v.pitta_score)} r="4.5" fill="#D4A359" stroke="#000000" strokeWidth="1.5" />
                      <circle cx={x} cy={getY(v.kapha_score)} r="4.5" fill="#52B788" stroke="#000000" strokeWidth="1.5" />
                      <text x={x} y={chartH - 8} textAnchor="middle" className="fill-[#A3A3A3] text-[9.5px] landing-mono">
                        V{i + 1} · {dt}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Delta Summary Card */}
          <div className="lg:col-span-4 min-w-0 rounded-2xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                Vikriti progression summary
              </span>

              {trend.delta ? (
                <>
                  <div className="flex items-center gap-2">
                    {trend.delta.improving ? (
                      <TrendDown size={22} weight="bold" className="text-[#52B788]" aria-hidden="true" />
                    ) : (
                      <TrendUp size={22} weight="bold" className="text-[#E07A5F]" aria-hidden="true" />
                    )}
                    <h3 className="heading-5 text-[#FFFFFF]">
                      {trend.delta.improving ? "Imbalance narrowing" : "Vikriti shifting"}
                    </h3>
                  </div>
                  <p className="caption-2 text-[#A3A3A3]">
                    Doshic spread changed by{" "}
                    <strong className="landing-mono text-[#FFFFFF]">
                      {trend.delta.spread_change > 0 ? "+" : ""}
                      {trend.delta.spread_change} pts
                    </strong>{" "}
                    between Visit 1 and Visit {trend.visit_count}.
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { name: "Vata Δ", val: trend.delta.vata_change, cls: "text-[#7C9CBF]" },
                      { name: "Pitta Δ", val: trend.delta.pitta_change, cls: "text-[#D4A359]" },
                      { name: "Kapha Δ", val: trend.delta.kapha_change, cls: "text-[#52B788]" },
                    ].map((d) => (
                      <div key={d.name} className="bg-[#181818] rounded-xl p-3 text-center border border-[#313131]">
                        <div className="caption-5 text-[#A3A3A3]">{d.name}</div>
                        <div className={`landing-mono title-4 mt-0.5 ${d.cls}`}>
                          {d.val > 0 ? "+" : ""}
                          {d.val}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="caption-2 text-[#A3A3A3]">
                  Record at least 2 consultations under patient code{" "}
                  <strong className="landing-mono text-[#FFFFFF]">{trend.patient_code}</strong> to compute longitudinal
                  Vikriti delta trajectories.
                </p>
              )}
            </div>

            <div className="caption-4 text-[#A3A3A3] pt-3 border-t border-[#313131]">
              Latest verified constitution:{" "}
              <strong className="text-[#FFFFFF]">{visits[visits.length - 1]?.display_dosha}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Assessment History Table */}
      <div className="rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#313131] bg-[#131209]/70 flex items-center justify-between">
          <h2 className="title-3 text-[#FFFFFF] flex items-center gap-2">
            <FileText size={16} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
            <span>Saved anonymized consultation records ({records.length})</span>
          </h2>
        </div>

        <div className="divide-y divide-[#313131]/70">
          {records.length === 0 && (
            <div className="p-8 text-center body-5 text-[#A3A3A3]">
              No saved assessments yet. Complete a Prakrthi Wizard assessment with &ldquo;Save visit&rdquo; enabled.
            </div>
          )}

          {records.map((rec) => (
            <div
              key={rec.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#1F1F1F]/65 transition-colors duration-200"
            >
              <div className="flex flex-col gap-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="landing-mono caption-4 px-2 py-0.5 rounded bg-[#272727] border border-[#313131] text-[#FFFFFF]">
                    {rec.patient_code}
                  </span>
                  <span className="title-2 text-[#FFFFFF]">{rec.display_dosha}</span>
                  <span className="landing-mono caption-4 text-[#D4A359]">
                    {rec.confidence}% conf.
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 caption-5 px-2 py-0.5 rounded border ${
                      rec.practitioner_status === "verified"
                        ? "bg-[#131209] text-[#52B788] border-[#52B788]/40"
                        : rec.practitioner_status === "adjusted"
                          ? "bg-[#131209] text-[#D4A359] border-[#D4A359]/40"
                          : "bg-[#1F1F1F] text-[#A3A3A3] border-[#313131]"
                    }`}
                  >
                    {rec.practitioner_status === "verified" ? (
                      <CheckCircle size={12} weight="fill" aria-hidden="true" />
                    ) : rec.practitioner_status === "adjusted" ? (
                      <UserCheck size={12} weight="bold" aria-hidden="true" />
                    ) : (
                      <Clock size={12} weight="bold" aria-hidden="true" />
                    )}
                    <span className="capitalize">{rec.practitioner_status}</span>
                  </span>
                </div>

                <div className="caption-4 text-[#D4D4D4]">
                  {rec.visit_label} ·{" "}
                  <span className="text-[#A3A3A3]">{new Date(rec.created_at).toLocaleString()}</span>
                </div>

                <div className="caption-4 text-[#A3A3A3]">
                  Vata <strong className="landing-mono text-[#7C9CBF]">{rec.vata_score}%</strong> · Pitta{" "}
                  <strong className="landing-mono text-[#D4A359]">{rec.pitta_score}%</strong> · Kapha{" "}
                  <strong className="landing-mono text-[#52B788]">{rec.kapha_score}%</strong> — {rec.vikrthi_state}
                </div>

                {rec.practitioner_notes && (
                  <p className="caption-4 text-[#D4D4D4] bg-[#131209] rounded-lg px-3 py-2 border border-[#313131] mt-1">
                    Practitioner note: &ldquo;{rec.practitioner_notes}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenReport && (
                  <button
                    type="button"
                    onClick={async () => {
                      const full = await api.historyItem(rec.id);
                      if (full.full_result && full.full_result.xai) {
                        onOpenReport(full);
                      } else {
                        handleSelectCode(rec.patient_code);
                      }
                    }}
                    className="landing-focus landing-press px-3 py-2 rounded-lg bg-[#272727] border border-[#313131] button-xsm text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] cursor-pointer"
                  >
                    Inspect trend
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(rec.id)}
                  title="Delete anonymized record"
                  aria-label="Delete anonymized record"
                  className="landing-focus landing-press inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#A3A3A3] hover:text-[#E07A5F] hover:border-[#E07A5F]/50 cursor-pointer"
                >
                  <Trash size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
