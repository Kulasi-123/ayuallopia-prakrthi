"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CaretRight,
  ChartBar,
  CheckCircle,
  Compass,
  Flask,
  ListChecks,
  Question,
  ShieldCheck,
  SquaresFour,
} from "@phosphor-icons/react";

const NAV_LINKS = [
  {
    id: "problem",
    num: "01",
    label: "Why it helps",
    hint: "Better than point quizzes",
    href: "#problem",
    icon: Compass,
  },
  {
    id: "benefits",
    num: "02",
    label: "Benefits",
    hint: "Safe, clear, and private",
    href: "#benefits",
    icon: ShieldCheck,
  },
  {
    id: "how-it-works",
    num: "03",
    label: "How it works",
    hint: "Three simple steps",
    href: "#how-it-works",
    icon: ListChecks,
  },
  {
    id: "validation",
    num: "04",
    label: "Accuracy",
    hint: "Tested on 1,200 records",
    href: "#validation",
    icon: ChartBar,
  },
  {
    id: "faq",
    num: "05",
    label: "Questions",
    hint: "Quick plain answers",
    href: "#faq",
    icon: Question,
  },
];

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const sectionIds = ["hero", ...NAV_LINKS.map((item) => item.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.05 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav
          aria-label="Primary landing navigation"
          className="pointer-events-auto inline-flex items-center gap-2 p-2 rounded-2xl bg-[#181818]/90 backdrop-blur-md border border-[#313131]"
        >
          {/* Brand emblem & wordmark — nested radius: 16px - 8px = 8px (rounded-lg) */}
          <Link
            href="/"
            aria-current="page"
            onClick={() => setMenuOpen(false)}
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#131209] border border-[#313131] text-[#FFFFFF] hover:bg-[#1F1F1F] title-4"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="#D4A359" strokeWidth="1.6" strokeDasharray="2 2" />
              <polygon points="12,5 18,16 6,16" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
              <circle cx="12" cy="12.5" r="2" fill="#D4A359" />
            </svg>
            <span>AyuAllopia</span>
          </Link>

          <span className="hidden md:block w-px h-4 bg-[#313131]" aria-hidden="true" />

          {/* Desktop links */}
          <ul className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isCurrent ? "location" : undefined}
                    className={`landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg title-4 border ${
                      isCurrent
                        ? "bg-[#272727] border-[#313131] text-[#FFFFFF]"
                        : "border-transparent text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
                    }`}
                  >
                    {isCurrent && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4A359]" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Primary CTA (visible sm+) */}
          <Link
            href="/app?view=assess"
            onClick={() => setMenuOpen(false)}
            className="landing-focus landing-press hidden sm:inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm"
          >
            <span>Start free assessment</span>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>

          {/* Mobile animated menu toggle with refined label */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-panel"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`landing-focus landing-press md:hidden inline-flex items-center gap-2 py-2 px-3 rounded-lg border cursor-pointer ${
              menuOpen
                ? "bg-[#272727] border-[#D4A359] text-[#FFFFFF]"
                : "bg-[#1F1F1F] border-[#313131] text-[#FFFFFF] hover:bg-[#272727]"
            }`}
          >
            <span className="caption-3 landing-mono">{menuOpen ? "Close" : "Menu"}</span>
            <span className="relative w-4 h-4 flex flex-col justify-center items-center">
              <span
                className="block w-4 h-0.5 bg-[#FFFFFF] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: menuOpen ? "translateY(1px) rotate(45deg)" : "translateY(-3px) rotate(0deg)",
                }}
              />
              <span
                className="block w-4 h-0.5 bg-[#D4A359] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: menuOpen ? "translateY(-1px) rotate(-45deg)" : "translateY(3px) rotate(0deg)",
                }}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Full height editorial mobile menu panel (B7) */}
      <div
        id="mobile-navigation-panel"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 md:hidden bg-[#000000]/94 backdrop-blur-xl overflow-y-auto transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="min-h-full flex flex-col justify-between gap-6 px-4 pt-24 pb-8 max-w-md mx-auto">
          <div className="flex flex-col gap-4">
            {/* Editorial section header bar */}
            <div
              data-open={menuOpen ? "true" : "false"}
              style={{ transitionDelay: menuOpen ? "0ms" : "0ms" }}
              className="mobile-nav-link flex items-center justify-between gap-2 px-1"
            >
              <span className="caption-3 text-[#D4A359] landing-mono">Explore page</span>
              <span className="inline-flex items-center gap-2 py-1 px-2 rounded-md bg-[#181818] border border-[#313131] caption-5 text-[#A3A3A3] landing-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#52B788] breath-node" aria-hidden="true" />
                <span>6 body types · Free</span>
              </span>
            </div>

            {/* Framed section navigation card — outer 16px, p-2 (8px), inner 8px (rounded-lg) */}
            <nav
              aria-label="Mobile landing navigation"
              className="rounded-2xl bg-[#181818] border border-[#313131] p-2 flex flex-col gap-1"
            >
              {NAV_LINKS.map((item, idx) => {
                const IconComponent = item.icon;
                const isCurrent = activeSection === item.id;
                const delayMs = Math.min((idx + 1) * 60, 400);

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    tabIndex={menuOpen ? 0 : -1}
                    aria-current={isCurrent ? "location" : undefined}
                    data-open={menuOpen ? "true" : "false"}
                    style={{ transitionDelay: menuOpen ? `${delayMs}ms` : "0ms" }}
                    onClick={() => setMenuOpen(false)}
                    className={`mobile-nav-link group landing-focus landing-press flex items-center justify-between gap-3 p-3 rounded-lg border ${
                      isCurrent
                        ? "bg-[#131209] border-[#313131]"
                        : "bg-transparent border-transparent hover:bg-[#1F1F1F] hover:border-[#313131]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`caption-5 landing-mono shrink-0 ${
                          isCurrent ? "text-[#D4A359]" : "text-[#737373]"
                        }`}
                      >
                        {item.num}
                      </span>
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 ${
                          isCurrent
                            ? "bg-[#181818] border-[#313131] text-[#D4A359]"
                            : "bg-[#1F1F1F] border-[#313131] text-[#A3A3A3] group-hover:text-[#FFFFFF]"
                        }`}
                      >
                        <IconComponent size={16} weight="regular" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span
                          className={`title-3 truncate ${
                            isCurrent ? "text-[#FFFFFF]" : "text-[#D4D4D4] group-hover:text-[#FFFFFF]"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="caption-5 text-[#A3A3A3] truncate">{item.hint}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isCurrent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#52B788]" aria-hidden="true" />
                      )}
                      <CaretRight
                        size={14}
                        weight="bold"
                        aria-hidden="true"
                        className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 ${
                          isCurrent ? "text-[#D4A359]" : "text-[#737373] group-hover:text-[#FFFFFF]"
                        }`}
                      />
                    </div>
                  </a>
                );
              })}
            </nav>

            {/* Quick app destinations */}
            <div
              data-open={menuOpen ? "true" : "false"}
              style={{ transitionDelay: menuOpen ? "360ms" : "0ms" }}
              className="mobile-nav-link grid grid-cols-2 gap-3"
            >
              <Link
                href="/app"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                className="landing-focus landing-press rounded-2xl bg-[#181818] border border-[#313131] hover:bg-[#1F1F1F] p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#272727] border border-[#313131] text-[#D4A359]">
                    <SquaresFour size={16} weight="regular" aria-hidden="true" />
                  </span>
                  <ArrowUpRight size={14} weight="bold" className="text-[#A3A3A3]" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="title-4 text-[#FFFFFF]">Open app</span>
                  <span className="caption-5 text-[#A3A3A3]">Full workspace</span>
                </div>
              </Link>

              <Link
                href="/app?view=lab"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
                className="landing-focus landing-press rounded-2xl bg-[#181818] border border-[#313131] hover:bg-[#1F1F1F] p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#272727] border border-[#313131] text-[#52B788]">
                    <Flask size={16} weight="regular" aria-hidden="true" />
                  </span>
                  <ArrowUpRight size={14} weight="bold" className="text-[#A3A3A3]" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="title-4 text-[#FFFFFF]">Accuracy lab</span>
                  <span className="caption-5 text-[#A3A3A3]">Model test scores</span>
                </div>
              </Link>
            </div>
          </div>

          {/* Framed bottom action card — outer 24px (rounded-3xl) - 16px (p-4) = 8px (rounded-lg) */}
          <div
            data-open={menuOpen ? "true" : "false"}
            style={{ transitionDelay: menuOpen ? "400ms" : "0ms" }}
            className="mobile-nav-link rounded-3xl bg-[#131209] border border-[#313131] p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#7C9CBF]" aria-hidden="true" />
                <span className="w-2 h-2 rounded-full bg-[#D4A359]" aria-hidden="true" />
                <span className="w-2 h-2 rounded-full bg-[#52B788]" aria-hidden="true" />
                <span className="caption-4 text-[#D4D4D4]">Vata · Pitta · Kapha</span>
              </div>
              <span className="caption-5 text-[#A3A3A3] landing-mono">3 min check</span>
            </div>

            <Link
              href="/app?view=assess"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="landing-focus landing-press inline-flex items-center justify-between py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md w-full"
            >
              <span>Start free assessment</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2">
              <CheckCircle size={14} weight="fill" className="text-[#52B788] shrink-0" aria-hidden="true" />
              <p className="caption-5 text-[#A3A3A3]">
                Free to try · No signup · No personal data saved
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
