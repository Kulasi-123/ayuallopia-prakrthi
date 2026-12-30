"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpenText,
  ChartBar,
  ClipboardText,
  ClockCounterClockwise,
  Pulse,
  Sparkle,
} from "@phosphor-icons/react";

export type AppView = "overview" | "assess" | "lab" | "rag" | "history";

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  apiOnline: boolean | null;
  hasActiveReport: boolean;
}

const NAV_ITEMS: { key: AppView; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview", icon: <Sparkle size={14} weight="bold" aria-hidden="true" /> },
  { key: "assess", label: "Prakrthi Wizard", icon: <ClipboardText size={14} weight="bold" aria-hidden="true" /> },
  { key: "rag", label: "ICD-11 RAG", icon: <BookOpenText size={14} weight="bold" aria-hidden="true" /> },
  { key: "history", label: "Vikriti Tracker", icon: <ClockCounterClockwise size={14} weight="bold" aria-hidden="true" /> },
];

export function Header({ activeView, onNavigate, apiOnline, hasActiveReport }: HeaderProps) {
  const isLabActive = activeView === "lab";

  return (
    <header className="no-print sticky top-0 z-40 w-full px-3 sm:px-6 lg:px-8 pt-3 pb-2">
      <div className="max-w-7xl mx-auto w-full rounded-2xl bg-[#181818]/88 backdrop-blur-md border border-[#313131] px-3 py-2 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          {/* Left: Back to landing + Brand identity */}
          <div className="flex items-center gap-2 min-w-0 shrink">
            <Link
              href="/"
              title="Back to landing page"
              aria-label="Back to landing page"
              className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#272727] shrink-0"
            >
              <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => onNavigate("overview")}
              className="landing-focus landing-press flex items-center gap-2 py-1 px-2 rounded-lg bg-[#131209] border border-[#313131] hover:bg-[#1F1F1F] text-left cursor-pointer min-w-0 shrink"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                <circle cx="12" cy="12" r="9" stroke="#D4A359" strokeWidth="1.6" strokeDasharray="2 2" />
                <polygon points="12,5 18,16 6,16" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
                <circle cx="12" cy="12.5" r="2" fill="#D4A359" />
              </svg>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="title-4 text-[#FFFFFF] leading-none truncate">AyuAllopia</span>
                  <span className="hidden sm:inline-block caption-5 landing-mono px-2 py-0.5 rounded bg-[#181818] text-[#D4A359] border border-[#313131] whitespace-nowrap">
                    Prakrthi AI
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Center: Core Clinical Workflow Navigation */}
          <nav
            aria-label="Primary clinical navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#131209] border border-[#313131] shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={active ? "page" : undefined}
                  className={`landing-focus landing-press relative inline-flex items-center gap-2 px-3 py-1.5 rounded-lg button-xsm whitespace-nowrap cursor-pointer border ${
                    active
                      ? "bg-[#272727] text-[#FFFFFF] border-[#313131]"
                      : "bg-transparent text-[#A3A3A3] border-transparent hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
                  }`}
                >
                  <span className={active ? "text-[#D4A359]" : "text-[#A3A3A3]"}>{item.icon}</span>
                  <span>{item.label}</span>
                  {item.key === "assess" && hasActiveReport && !active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#52B788] shrink-0" title="Report ready" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Dedicated Model & XAI Lab Button + Live API Status */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("lab")}
              aria-current={isLabActive ? "page" : undefined}
              className={`landing-focus landing-press inline-flex items-center gap-2 px-3 py-2 rounded-lg button-xsm whitespace-nowrap cursor-pointer border ${
                isLabActive
                  ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                  : "bg-[#131209] text-[#D4A359] border-[#D4A359]/45 hover:bg-[#1F1F1F] hover:border-[#D4A359]"
              }`}
            >
              <ChartBar size={14} weight="bold" aria-hidden="true" />
              <span className="sm:hidden">XAI Lab</span>
              <span className="hidden sm:inline">Model &amp; XAI Lab</span>
            </button>

            <div
              title={
                apiOnline === true
                  ? "FastAPI connected · 5 ML models loaded · Zero-PII"
                  : apiOnline === false
                    ? "FastAPI backend offline"
                    : "Connecting to FastAPI backend..."
              }
              className={`hidden xl:inline-flex items-center gap-2 px-3 py-2 rounded-lg caption-5 landing-mono whitespace-nowrap border ${
                apiOnline === true
                  ? "bg-[#131209] text-[#52B788] border-[#313131]"
                  : apiOnline === false
                    ? "bg-[#131209] text-[#E07A5F] border-[#E07A5F]/40"
                    : "bg-[#1F1F1F] text-[#A3A3A3] border-[#313131]"
              }`}
            >
              <Pulse
                size={13}
                weight="bold"
                aria-hidden="true"
                className={apiOnline === true ? "breath-node" : ""}
              />
              <span>
                {apiOnline === true ? "5 Models Live" : apiOnline === false ? "API Offline" : "Connecting..."}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        <nav
          aria-label="Mobile clinical navigation"
          className="flex lg:hidden items-center gap-1 overflow-x-auto no-scrollbar pt-1 border-t border-[#313131]/70 w-full"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={active ? "page" : undefined}
                className={`landing-focus landing-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg button-xsm whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? "bg-[#272727] text-[#FFFFFF] border-[#313131]"
                    : "bg-[#131209] text-[#A3A3A3] border-[#313131]/70 hover:text-[#FFFFFF]"
                }`}
              >
                <span className={active ? "text-[#D4A359]" : "text-[#A3A3A3]"}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
