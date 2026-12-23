"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  Sparkles,
  Stethoscope,
  CheckCircle2,
  ScrollText,
  ArrowUpRight,
} from "lucide-react";
import { api, type IcdMapping, type RagResponse } from "@/lib/api";

interface RagAssistantProps {
  activeDoshaContext?: string | null;
}

const SAMPLE_QUERIES = [
  "What Ayurvedic condition maps to GERD and acid reflux?",
  "Type 2 diabetes metabolic syndrome Prameha guidance",
  "Osteoarthritis joint pain Sandhivata Vata treatment",
  "Anxiety insomnia Manasa Roga Medhya Rasayana",
  "Eczema psoriasis inflammatory skin Kushta Pitta",
  "Allergic rhinitis sinus congestion Kapha",
];

export function RagAssistant({ activeDoshaContext }: RagAssistantProps) {
  const [query, setQuery] = useState("");
  const [doshaFilter, setDoshaFilter] = useState(activeDoshaContext || "");
  const [loading, setLoading] = useState(false);
  const [ragResult, setRagResult] = useState<RagResponse | null>(null);
  const [corpus, setCorpus] = useState<IcdMapping[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeDoshaContext) setDoshaFilter(activeDoshaContext);
  }, [activeDoshaContext]);

  useEffect(() => {
    api
      .icd11Corpus()
      .then((res) => setCorpus(res.mappings))
      .catch(() => {});
  }, []);

  const handleSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) return;
    if (overrideQuery) setQuery(overrideQuery);
    setLoading(true);
    setError(null);
    try {
      const res = await api.ragQuery(q, doshaFilter || undefined);
      setRagResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to query RAG engine.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-saffron font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Layer 4 · Deterministic Zero-Hallucination RAG</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
            Ayurvedic – WHO ICD-11 Cross-Disciplinary Assistant
          </h1>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            TF-IDF cosine-similarity retrieval strictly bounded to curated SLAMC guidelines,{" "}
            <em>Charaka Samhita</em>, <em>Sushruta Samhita</em>, and WHO ICD-11 classifications.
          </p>
        </div>

        {/* Optional Patient Constitution Context */}
        <div className="flex items-center gap-2 bg-parchment border border-forest/15 rounded-xl px-3 py-2">
          <span className="text-xs font-medium text-ink-muted">Patient Prakriti Context:</span>
          <select
            value={doshaFilter}
            onChange={(e) => setDoshaFilter(e.target.value)}
            className="text-xs font-semibold text-forest bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="">General (All Doshas)</option>
            <option value="Vata">Vata</option>
            <option value="Pitta">Pitta</option>
            <option value="Kapha">Kapha</option>
            <option value="Vata+Pitta">Vata–Pitta</option>
            <option value="Vata+Kapha">Vata–Kapha</option>
            <option value="Pitta+Kapha">Pitta–Kapha</option>
          </select>
        </div>
      </div>

      {/* Query Console */}
      <div className="atelier-card-warm rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Ask about an Ayurvedic condition, symptom, herb, or ICD-11 allopathic mapping..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-forest/15 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-forest focus:ring-2 focus:ring-forest/10"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="px-6 py-3.5 rounded-2xl bg-forest text-parchment font-semibold text-sm hover:bg-forest-deep disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4 text-saffron" />
            <span>{loading ? "Retrieving..." : "Search Corpus"}</span>
          </button>
        </div>

        {/* Sample Prompt Pills */}
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((sq) => (
            <button
              key={sq}
              onClick={() => handleSearch(sq)}
              className="text-xs px-3 py-1.5 rounded-full bg-white/80 border border-forest/12 hover:border-saffron/50 hover:bg-white text-ink-muted hover:text-forest transition-all cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-pitta/10 border border-pitta/25 text-xs text-[#9B3B16]">
            {error}
          </div>
        )}
      </div>

      {/* Retrieval Result */}
      {ragResult && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-kapha" />
              <span className="text-sm font-semibold text-forest">
                Top Retrieved Clinical Mappings
              </span>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-alabaster text-ink-muted border border-forest/10">
              {ragResult.retrieval_method}
            </span>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            {ragResult.matches.map((m, idx) => (
              <div
                key={m.id}
                className={`rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
                  idx === 0
                    ? "atelier-card-warm ring-1 ring-saffron/40"
                    : "atelier-card"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-forest text-parchment">
                      ICD-11: {m.icd11_code}
                    </span>
                    {typeof m.similarity_score === "number" && (
                      <span className="font-mono text-[11px] text-[#8E6114] font-semibold">
                        Cosine {(m.similarity_score * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-forest leading-tight">
                      {m.ayurvedic}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-pitta mt-1">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>{m.allopathic}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-forest/8 text-forest font-medium">
                      <Stethoscope className="w-3 h-3" />
                      {m.specialty}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-alabaster text-ink-muted">
                      {m.ayurvedic_stream}
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed">{m.clinical_summary}</p>

                  <div className="p-3 rounded-xl bg-parchment/90 border border-forest/10 text-xs text-ink leading-relaxed">
                    <span className="font-semibold text-forest block mb-0.5">
                      SLAMC Integrative Guidance:
                    </span>
                    {m.integrative_guidance}
                  </div>
                </div>

                <div className="pt-2 border-t border-forest/10 flex items-center justify-between text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1 italic">
                    <ScrollText className="w-3 h-3 text-saffron" />
                    {m.source}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Curated Corpus Reference Directory */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Curated Ayurvedic–Allopathic Reference Directory
            </h2>
            <p className="text-xs text-ink-muted">
              {corpus.length} verified SLAMC &amp; WHO ICD-11 clinical entries indexed in the vector store
            </p>
          </div>
        </div>

        <div className="atelier-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-alabaster/90 border-b border-forest/10 text-ink-muted uppercase font-mono text-[10px] tracking-wider">
                  <th className="py-3 px-4">Ayurvedic Concept</th>
                  <th className="py-3 px-4">Allopathic Equivalent</th>
                  <th className="py-3 px-4">ICD-11</th>
                  <th className="py-3 px-4">Western Specialty</th>
                  <th className="py-3 px-4">Associated Doshas</th>
                  <th className="py-3 px-4">Classical Citation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/8">
                {corpus.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => handleSearch(`${row.ayurvedic} ${row.allopathic}`)}
                    className="hover:bg-saffron-soft/30 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-semibold text-forest">
                      <div>{row.ayurvedic}</div>
                      <div className="text-[10px] text-ink-muted font-normal">{row.ayurvedic_stream}</div>
                    </td>
                    <td className="py-3 px-4 text-ink font-medium">{row.allopathic}</td>
                    <td className="py-3 px-4 font-mono text-[#8E6114] font-semibold">{row.icd11_code}</td>
                    <td className="py-3 px-4 text-ink-muted">{row.specialty}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {row.doshas.slice(0, 3).map((d) => (
                          <span
                            key={d}
                            className="px-2 py-0.5 rounded-full bg-alabaster text-[10px] font-medium text-forest"
                          >
                            {d.replace("+", "-")}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-ink-muted italic">{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
