"use client";

import { useEffect, useState, useCallback } from "react";
import {
  History,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  Clock,
  Trash2,
  UserCheck,
  FileText,
  RefreshCw,
} from "lucide-react";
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

  const loadAll = useCallback(async (codeToFocus?: string) => {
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
  }, [selectedCode]);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-saffron font-semibold">
            <History className="w-3.5 h-3.5" />
            <span>Zero-PII Longitudinal Clinical Registry</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
            Longitudinal Vikriti Tracker
          </h1>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            Quantifies transient doshic progression or stabilization across sequential consultations using
            anonymized patient codes (PDPA 2022 &amp; UK GDPR compliant).
          </p>
        </div>

        <button
          onClick={() => loadAll(selectedCode)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-parchment border border-forest/15 text-xs font-semibold text-forest hover:bg-alabaster cursor-pointer self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Patient Code Selector Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-ink-muted mr-1">
          Patient Codes:
        </span>
        {codes.map((c) => (
          <button
            key={c.patient_code}
            onClick={() => handleSelectCode(c.patient_code)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer border ${
              selectedCode === c.patient_code
                ? "bg-forest text-parchment border-forest shadow-sm"
                : "bg-white/80 text-forest border-forest/15 hover:border-saffron"
            }`}
          >
            {c.patient_code} ({c.visit_count} {c.visit_count === 1 ? "visit" : "visits"})
          </button>
        ))}
      </div>

      {/* Longitudinal Trend Chart Card */}
      {trend && visits.length > 0 && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 min-w-0 atelier-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Tridosha Trajectory · <span className="font-mono text-lg">{trend.patient_code}</span>
                </h2>
                <p className="text-xs text-ink-muted">
                  Sequential Vata, Pitta, and Kapha balance across {trend.visit_count} recorded consultation
                  {trend.visit_count !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                <span className="flex items-center gap-1.5 text-vata">
                  <span className="w-2.5 h-2.5 rounded-full bg-vata" /> Vata
                </span>
                <span className="flex items-center gap-1.5 text-pitta">
                  <span className="w-2.5 h-2.5 rounded-full bg-pitta" /> Pitta
                </span>
                <span className="flex items-center gap-1.5 text-kapha">
                  <span className="w-2.5 h-2.5 rounded-full bg-kapha" /> Kapha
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
                        stroke="#143A2E"
                        strokeOpacity={tick === 0 ? 0.2 : 0.08}
                        strokeDasharray={tick === 0 ? undefined : "3 3"}
                      />
                      <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-ink-muted text-[9px] font-mono">
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Lines */}
                {visits.length >= 2 && (
                  <>
                    <path d={buildPath("vata_score")} fill="none" stroke="#4A689A" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={buildPath("pitta_score")} fill="none" stroke="#D1582A" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={buildPath("kapha_score")} fill="none" stroke="#1E7A5F" strokeWidth="2.5" strokeLinecap="round" />
                  </>
                )}

                {/* Points + X labels */}
                {visits.map((v, i) => {
                  const x = getX(i);
                  const dt = new Date(v.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
                  return (
                    <g key={v.id}>
                      <circle cx={x} cy={getY(v.vata_score)} r="4.5" fill="#4A689A" stroke="#FAF7F2" strokeWidth="1.5" />
                      <circle cx={x} cy={getY(v.pitta_score)} r="4.5" fill="#D1582A" stroke="#FAF7F2" strokeWidth="1.5" />
                      <circle cx={x} cy={getY(v.kapha_score)} r="4.5" fill="#1E7A5F" stroke="#FAF7F2" strokeWidth="1.5" />
                      <text x={x} y={chartH - 8} textAnchor="middle" className="fill-ink-muted text-[9.5px] font-mono">
                        V{i + 1} · {dt}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Delta Summary Card */}
          <div className="lg:col-span-4 min-w-0 atelier-card-warm rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E6114] font-semibold">
                Vikriti Progression Summary
              </span>

              {trend.delta ? (
                <>
                  <div className="flex items-center gap-2">
                    {trend.delta.improving ? (
                      <TrendingDown className="w-6 h-6 text-kapha" />
                    ) : (
                      <TrendingUp className="w-6 h-6 text-pitta" />
                    )}
                    <h3 className="font-serif text-2xl font-semibold text-forest">
                      {trend.delta.improving ? "Imbalance Narrowing" : "Vikriti Shifting"}
                    </h3>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Doshic spread changed by{" "}
                    <strong className="font-mono text-forest">
                      {trend.delta.spread_change > 0 ? "+" : ""}
                      {trend.delta.spread_change} pts
                    </strong>{" "}
                    between Visit 1 and Visit {trend.visit_count}.
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { name: "Vata Δ", val: trend.delta.vata_change, cls: "text-vata" },
                      { name: "Pitta Δ", val: trend.delta.pitta_change, cls: "text-pitta" },
                      { name: "Kapha Δ", val: trend.delta.kapha_change, cls: "text-kapha" },
                    ].map((d) => (
                      <div key={d.name} className="bg-white/80 rounded-xl p-2.5 text-center border border-forest/10">
                        <div className="text-[10px] text-ink-muted">{d.name}</div>
                        <div className={`font-mono text-sm font-bold ${d.cls}`}>
                          {d.val > 0 ? "+" : ""}
                          {d.val}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-ink-muted leading-relaxed">
                  Record at least 2 consultations under patient code{" "}
                  <strong className="font-mono text-forest">{trend.patient_code}</strong> to compute longitudinal
                  Vikriti delta trajectories.
                </p>
              )}
            </div>

            <div className="text-[11px] text-ink-muted pt-3 border-t border-saffron/20">
              Latest verified constitution:{" "}
              <strong className="text-forest">{visits[visits.length - 1]?.display_dosha}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Assessment History Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/10 bg-alabaster/60 flex items-center justify-between">
          <h2 className="font-semibold text-sm text-forest flex items-center gap-2">
            <FileText className="w-4 h-4 text-saffron" />
            <span>Saved Anonymized Consultation Records ({records.length})</span>
          </h2>
        </div>

        <div className="divide-y divide-forest/10">
          {records.length === 0 && (
            <div className="p-8 text-center text-sm text-ink-muted">
              No saved assessments yet. Complete a Prakrthi Wizard assessment with &ldquo;Save to Zero-PII Registry&rdquo;
              enabled.
            </div>
          )}

          {records.map((rec) => (
            <div
              key={rec.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-parchment/60 transition-colors"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-forest text-parchment">
                    {rec.patient_code}
                  </span>
                  <span className="font-serif text-xl font-semibold text-forest">
                    {rec.display_dosha}
                  </span>
                  <span className="font-mono text-xs text-[#8E6114] font-semibold">
                    {rec.confidence}% conf.
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      rec.practitioner_status === "verified"
                        ? "bg-kapha/12 text-kapha"
                        : rec.practitioner_status === "adjusted"
                        ? "bg-saffron-soft text-[#8E6114]"
                        : "bg-alabaster text-ink-muted"
                    }`}
                  >
                    {rec.practitioner_status === "verified" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : rec.practitioner_status === "adjusted" ? (
                      <UserCheck className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    <span className="capitalize">{rec.practitioner_status}</span>
                  </span>
                </div>

                <div className="text-xs font-medium text-ink">
                  {rec.visit_label} ·{" "}
                  <span className="text-ink-muted font-normal">
                    {new Date(rec.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="text-xs text-ink-muted">
                  Vata <strong className="font-mono text-vata">{rec.vata_score}%</strong> · Pitta{" "}
                  <strong className="font-mono text-pitta">{rec.pitta_score}%</strong> · Kapha{" "}
                  <strong className="font-mono text-kapha">{rec.kapha_score}%</strong> — {rec.vikrthi_state}
                </div>

                {rec.practitioner_notes && (
                  <p className="text-xs italic text-forest/90 bg-alabaster/70 rounded-lg px-3 py-2 border border-forest/8 mt-2">
                    Practitioner Note: &ldquo;{rec.practitioner_notes}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenReport && (
                  <button
                    onClick={async () => {
                      const full = await api.historyItem(rec.id);
                      if (full.full_result && full.full_result.xai) {
                        onOpenReport(full);
                      } else {
                        handleSelectCode(rec.patient_code);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-parchment border border-forest/15 text-xs font-semibold text-forest hover:bg-alabaster cursor-pointer"
                  >
                    Inspect Trend
                  </button>
                )}
                <button
                  onClick={() => handleDelete(rec.id)}
                  title="Delete anonymized record"
                  className="p-2 rounded-xl border border-forest/10 text-ink-muted hover:text-pitta hover:border-pitta/30 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
