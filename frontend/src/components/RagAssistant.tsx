"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpenText,
  CheckCircle,
  MagnifyingGlass,
  Scroll,
  Sparkle,
  Stethoscope,
} from "@phosphor-icons/react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
            <BookOpenText size={14} weight="bold" aria-hidden="true" />
            <span>Layer 4 · Deterministic zero hallucination RAG</span>
          </div>
          <h1 className="heading-3 text-[#FFFFFF]">
            Ayurvedic &amp; WHO ICD 11 cross disciplinary assistant
          </h1>
          <p className="body-5 text-[#A3A3A3] max-w-2xl">
            TF IDF cosine similarity retrieval strictly bounded to curated SLAMC guidelines, Charaka Samhita, Sushruta
            Samhita, and WHO ICD 11 classifications.
          </p>
        </div>

        {/* Optional Patient Constitution Context */}
        <div className="flex items-center gap-2 bg-[#181818]/85 border border-[#313131] rounded-xl px-3 py-2 self-start md:self-auto">
          <span className="caption-4 text-[#A3A3A3]">Patient Prakriti Context:</span>
          <select
            value={doshaFilter}
            onChange={(e) => setDoshaFilter(e.target.value)}
            className="landing-focus caption-3 text-[#D4A359] bg-transparent cursor-pointer"
          >
            <option value="" className="bg-[#181818] text-[#FFFFFF]">General (All Doshas)</option>
            <option value="Vata" className="bg-[#181818] text-[#FFFFFF]">Vata</option>
            <option value="Pitta" className="bg-[#181818] text-[#FFFFFF]">Pitta</option>
            <option value="Kapha" className="bg-[#181818] text-[#FFFFFF]">Kapha</option>
            <option value="Vata+Pitta" className="bg-[#181818] text-[#FFFFFF]">Vata Pitta</option>
            <option value="Vata+Kapha" className="bg-[#181818] text-[#FFFFFF]">Vata Kapha</option>
            <option value="Pitta+Kapha" className="bg-[#181818] text-[#FFFFFF]">Pitta Kapha</option>
          </select>
        </div>
      </div>

      {/* Query Console */}
      <div className="rounded-3xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={16}
              weight="bold"
              className="text-[#A3A3A3] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Ask about an Ayurvedic condition, symptom, herb, or ICD 11 allopathic mapping..."
              className="landing-focus w-full pl-11 pr-4 py-3 rounded-xl bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF] placeholder:text-[#737373]"
            />
          </div>
          <button
            type="button"
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="landing-focus landing-press px-4 py-3 rounded-xl bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkle size={16} weight="fill" aria-hidden="true" />
            <span>{loading ? "Retrieving..." : "Search corpus"}</span>
          </button>
        </div>

        {/* Sample Prompt Pills */}
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => handleSearch(sq)}
              className="landing-focus landing-press caption-4 px-3 py-1.5 rounded-lg bg-[#181818] border border-[#313131] hover:border-[#D4A359] hover:text-[#FFFFFF] text-[#A3A3A3] cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-[#181818] border border-[#E07A5F]/50 caption-3 text-[#E07A5F]">
            {error}
          </div>
        )}
      </div>

      {/* Retrieval Result */}
      {ragResult && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle size={16} weight="fill" className="text-[#52B788]" aria-hidden="true" />
              <span className="title-3 text-[#FFFFFF]">Top retrieved clinical mappings</span>
            </div>
            <span className="caption-5 landing-mono px-3 py-1 rounded-lg bg-[#181818] text-[#A3A3A3] border border-[#313131]">
              {ragResult.retrieval_method}
            </span>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            {ragResult.matches.map((m, idx) => (
              <div
                key={m.id}
                className={`rounded-2xl p-5 flex flex-col justify-between gap-4 backdrop-blur-sm border ${
                  idx === 0
                    ? "bg-[#131209]/85 border-[#D4A359]/60"
                    : "bg-[#181818]/78 border-[#313131]"
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="landing-mono caption-5 px-2 py-0.5 rounded bg-[#272727] border border-[#313131] text-[#D4A359]">
                      ICD-11: {m.icd11_code}
                    </span>
                    {typeof m.similarity_score === "number" && (
                      <span className="landing-mono caption-5 text-[#52B788]">
                        Cosine {(m.similarity_score * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="heading-6 text-[#FFFFFF]">{m.ayurvedic}</h3>
                    <div className="flex items-center gap-1.5 caption-3 text-[#52B788] mt-1">
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                      <span>{m.allopathic}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 caption-5 px-2 py-0.5 rounded bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4]">
                      <Stethoscope size={12} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
                      <span>{m.specialty}</span>
                    </span>
                    <span className="caption-5 px-2 py-0.5 rounded bg-[#1F1F1F] border border-[#313131] text-[#A3A3A3]">
                      {m.ayurvedic_stream}
                    </span>
                  </div>

                  <p className="caption-2 text-[#A3A3A3]">{m.clinical_summary}</p>

                  <div className="p-3 rounded-xl bg-[#1F1F1F]/80 border border-[#313131] caption-4 text-[#D4D4D4]">
                    <span className="text-[#FFFFFF] font-semibold block mb-1">SLAMC integrative guidance:</span>
                    {m.integrative_guidance}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#313131] flex items-center justify-between caption-5 text-[#A3A3A3]">
                  <span className="inline-flex items-center gap-1.5">
                    <Scroll size={13} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
                    <span>{m.source}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Curated Corpus Reference Directory */}
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="heading-5 text-[#FFFFFF]">
              Curated Ayurvedic &amp; allopathic reference directory
            </h2>
            <p className="caption-2 text-[#A3A3A3] mt-1">
              {corpus.length} verified SLAMC &amp; WHO ICD 11 clinical entries indexed in the vector store
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse caption-4">
              <thead>
                <tr className="bg-[#131209]/70 border-b border-[#313131] text-[#A3A3A3] uppercase landing-mono caption-5 tracking-wider">
                  <th className="py-3 px-4">Ayurvedic Concept</th>
                  <th className="py-3 px-4">Allopathic Equivalent</th>
                  <th className="py-3 px-4">ICD-11</th>
                  <th className="py-3 px-4">Western Specialty</th>
                  <th className="py-3 px-4">Associated Doshas</th>
                  <th className="py-3 px-4">Classical Citation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313131]/70">
                {corpus.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => handleSearch(`${row.ayurvedic} ${row.allopathic}`)}
                    className="hover:bg-[#1F1F1F]/80 transition-colors duration-200 cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="title-4 text-[#FFFFFF]">{row.ayurvedic}</div>
                      <div className="caption-5 text-[#A3A3A3]">{row.ayurvedic_stream}</div>
                    </td>
                    <td className="py-3 px-4 text-[#D4D4D4]">{row.allopathic}</td>
                    <td className="py-3 px-4 landing-mono text-[#D4A359] font-semibold">{row.icd11_code}</td>
                    <td className="py-3 px-4 text-[#A3A3A3]">{row.specialty}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {row.doshas.slice(0, 3).map((d) => (
                          <span
                            key={d}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] border border-[#313131] caption-5 text-[#D4D4D4]"
                          >
                            {d.replace("+", " · ")}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 caption-5 text-[#A3A3A3]">{row.source}</td>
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
