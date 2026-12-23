# Shared Layouts — AyuAllopia Prakrthi

---

## Root Layout
- **File:** `frontend/src/app/layout.tsx`
- **Description:** Root HTML document loading Cormorant Garamond, Plus Jakarta Sans, and JetBrains Mono fonts and global styles.

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AyuAllopia Prakrthi — AI Ayurvedic Constitutional Clinical Decision-Support",
  description:
    "Machine learning-driven Ayurvedic Prakriti & Vikriti analysis platform featuring calibrated 6-class dual-dosha modeling, Marginal SHAP XAI, SLAMC-aligned RAG care plans, and WHO ICD-11 cross-mapping.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-forest/15 selection:text-forest">
        {children}
      </body>
    </html>
  );
}
```

---

## Top Navigation Header
- **File:** `frontend/src/components/Header.tsx`
- **Description:** Sticky glassmorphic header with AyuAllopia Prakrthi botanical emblem, 5-tab workspace switcher (`Overview`, `Prakrthi Wizard`, `Model & XAI Lab`, `ICD-11 RAG`, `Vikriti Tracker`), FastAPI live model status badge, and Zero-PII compliance pill.

```tsx
"use client";

import {
  Sparkles,
  ClipboardList,
  BarChart3,
  BookOpen,
  History,
  ShieldCheck,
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
  { key: "overview", label: "Overview", icon: <Sparkles className="w-4 h-4" /> },
  { key: "assess", label: "Prakrthi Wizard", icon: <ClipboardList className="w-4 h-4" /> },
  { key: "lab", label: "Model & XAI Lab", icon: <BarChart3 className="w-4 h-4" /> },
  { key: "rag", label: "ICD-11 RAG", icon: <BookOpen className="w-4 h-4" /> },
  { key: "history", label: "Vikriti Tracker", icon: <History className="w-4 h-4" /> },
];

export function Header({ activeView, onNavigate, apiOnline, hasActiveReport }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-forest/10 bg-parchment/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <button onClick={() => onNavigate("overview")} className="flex items-center gap-3 text-left group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest to-forest-soft flex items-center justify-center shadow-sm ring-1 ring-saffron/30">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#F6EAD3" strokeWidth="1.4" strokeDasharray="2 2" />
                <polygon points="12,4.5 18.5,16 5.5,16" stroke="#C58B2A" strokeWidth="1.6" fill="rgba(197,139,42,0.18)" />
                <circle cx="12" cy="12.5" r="2.2" fill="#FAF7F2" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-bold tracking-tight text-forest leading-none">AyuAllopia</span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-saffron-soft text-[#7E5510] border border-saffron/25">Prakrthi AI</span>
              </div>
              <p className="text-[11px] text-ink-muted hidden sm:block mt-0.5">Calibrated Constitutional &amp; Vikriti Clinical Decision Support</p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1 bg-alabaster/90 p-1 rounded-full border border-forest/10">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active ? "bg-forest text-parchment shadow-sm" : "text-ink-muted hover:text-forest hover:bg-parchment/70"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.key === "assess" && hasActiveReport && !active && <span className="w-1.5 h-1.5 rounded-full bg-saffron" />}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
              apiOnline === true ? "bg-kapha/10 text-[#145C46] border-kapha/25" : "bg-alabaster text-ink-muted border-forest/10"
            }`}>
              <Activity className="w-3 h-3" />
              <span>{apiOnline === true ? "FastAPI · 5 Models" : "Connecting..."}</span>
            </div>
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-forest/8 text-forest border border-forest/15">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero-PII
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
```

---

## Responsible AI Clinical Footer
- **File:** `frontend/src/components/DisclaimerBar.tsx`
- **Description:** Persistent LESP / SLAMC / PDPA 2022 clinical decision-support disclaimer footer.

```tsx
"use client";

import { ShieldCheck, Scale } from "lucide-react";

export function DisclaimerBar() {
  return (
    <footer className="no-print border-t border-forest/10 bg-alabaster/75 backdrop-blur-sm mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-ink-muted">
        <div className="flex items-start gap-2.5 max-w-3xl">
          <ShieldCheck className="w-4 h-4 text-forest shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-semibold text-forest">Clinical Decision-Support Boundary (LESP &amp; SLAMC):</span>{" "}
            AyuAllopia Prakrthi AI assists licensed Ayurvedic practitioners by providing calibrated constitutional
            probabilities and explainable trait attributions. It does <strong>not</strong> constitute an independent
            medical diagnosis or prescription.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest/8 text-forest font-medium border border-forest/15">
            <Scale className="w-3.5 h-3.5" />
            Zero-PII · PDPA 2022 &amp; UK GDPR
          </span>
          <span className="px-2.5 py-1 rounded-full bg-saffron-soft text-[#7E5510] font-medium border border-saffron/25">
            Class 1 Ethics · UN SDG 3 &amp; 10
          </span>
        </div>
      </div>
    </footer>
  );
}
```
