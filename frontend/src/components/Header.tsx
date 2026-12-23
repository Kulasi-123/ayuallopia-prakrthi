"use client";

import {
  Sparkles,
  ClipboardList,
  BarChart3,
  BookOpen,
  History,
  Activity,
} from "lucide-react";

export type AppView = "overview" | "assess" | "lab" | "rag" | "history";

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  apiOnline: boolean | null;
  hasActiveReport: boolean;
}

const NAV_ITEMS: { key: AppView; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview", icon: <Sparkles className="w-4 h-4 shrink-0" /> },
  { key: "assess", label: "Prakrthi Wizard", icon: <ClipboardList className="w-4 h-4 shrink-0" /> },
  { key: "rag", label: "ICD-11 RAG", icon: <BookOpen className="w-4 h-4 shrink-0" /> },
  { key: "history", label: "Vikriti Tracker", icon: <History className="w-4 h-4 shrink-0" /> },
];

export function Header({ activeView, onNavigate, apiOnline, hasActiveReport }: HeaderProps) {
  const isLabActive = activeView === "lab";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-forest/10 bg-parchment/88 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <button
            onClick={() => onNavigate("overview")}
            className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest to-forest-soft flex items-center justify-center shadow-sm ring-1 ring-saffron/30 group-hover:scale-105 transition-transform">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="#F6EAD3" strokeWidth="1.4" strokeDasharray="2 2" />
                <polygon points="12,4.5 18.5,16 5.5,16" stroke="#C58B2A" strokeWidth="1.6" fill="rgba(197,139,42,0.18)" />
                <circle cx="12" cy="12.5" r="2.2" fill="#FAF7F2" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-bold tracking-tight text-forest leading-none">
                  AyuAllopia
                </span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-saffron-soft text-[#7E5510] border border-saffron/25 whitespace-nowrap">
                  Prakrthi AI
                </span>
              </div>
              <p className="text-[11px] text-ink-muted hidden xl:block mt-0.5 whitespace-nowrap">
                Calibrated Constitutional &amp; Vikriti Clinical Decision Support
              </p>
            </div>
          </button>

          {/* Main Clinical Navigation (4 core workflow tabs) */}
          <nav className="hidden lg:flex items-center gap-1 bg-alabaster/90 p-1 rounded-full border border-forest/10">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-forest text-parchment shadow-sm"
                      : "text-ink-muted hover:text-forest hover:bg-parchment/70"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.key === "assess" && hasActiveReport && !active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-saffron shrink-0" title="Report ready" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Dedicated Model & XAI Lab Button + API Status */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate("lab")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isLabActive
                  ? "bg-forest text-parchment border-forest shadow-sm ring-2 ring-saffron/35"
                  : "bg-saffron-soft/70 text-[#7E5510] border-saffron/35 hover:bg-saffron-soft hover:border-saffron/60"
              }`}
            >
              <BarChart3 className={`w-3.5 h-3.5 shrink-0 ${isLabActive ? "text-saffron" : "text-[#9A6816]"}`} />
              <span>Model &amp; XAI Lab</span>
            </button>

            <div
              title={
                apiOnline === true
                  ? "FastAPI connected · 5 ML models loaded · Zero-PII"
                  : apiOnline === false
                  ? "FastAPI backend offline"
                  : "Connecting to FastAPI backend..."
              }
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-mono whitespace-nowrap border ${
                apiOnline === true
                  ? "bg-kapha/10 text-[#145C46] border-kapha/25"
                  : apiOnline === false
                  ? "bg-pitta/10 text-[#9B3B16] border-pitta/25"
                  : "bg-alabaster text-ink-muted border-forest/10"
              }`}
            >
              <Activity className="w-3 h-3 shrink-0" />
              <span>
                {apiOnline === true ? "5 Models Live" : apiOnline === false ? "API Offline" : "Connecting..."}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-2.5 -mx-1 px-1">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? "bg-forest text-parchment shadow-sm"
                    : "bg-alabaster text-ink-muted border border-forest/10"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
