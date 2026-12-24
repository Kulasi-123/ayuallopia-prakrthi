"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { id: "problem", label: "Why calibrate", href: "#problem" },
  { id: "benefits", label: "Benefits", href: "#benefits" },
  { id: "how-it-works", label: "How it works", href: "#how-it-works" },
  { id: "validation", label: "Validation", href: "#validation" },
  { id: "faq", label: "Questions", href: "#faq" },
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
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav
          aria-label="Primary landing navigation"
          className="pointer-events-auto inline-flex items-center gap-2 p-2 rounded-2xl bg-[#181818]/85 backdrop-blur-md border border-[#313131]"
        >
          <Link
            href="/"
            aria-current="page"
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#272727] text-[#FFFFFF] title-4"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="#D4A359" strokeWidth="1.6" strokeDasharray="2 2" />
              <polygon points="12,5 18,16 6,16" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
              <circle cx="12" cy="12.5" r="2" fill="#D4A359" />
            </svg>
            <span>AyuAllopia</span>
          </Link>

          <ul className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={isCurrent ? "location" : undefined}
                    className={`landing-focus landing-press inline-flex items-center py-2 px-3 rounded-lg title-4 ${
                      isCurrent
                        ? "bg-[#272727] text-[#FFFFFF]"
                        : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <Link
            href="/app?view=assess"
            className="landing-focus landing-press hidden sm:inline-flex items-center py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm"
          >
            Start clinical assessment
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-panel"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="landing-focus landing-press md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] cursor-pointer"
          >
            <span className="relative w-4 h-4 flex flex-col justify-center items-center">
              <span
                className="block w-4 h-0.5 bg-[#FFFFFF] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: menuOpen ? "translateY(1px) rotate(45deg)" : "translateY(-3px) rotate(0deg)",
                }}
              />
              <span
                className="block w-4 h-0.5 bg-[#FFFFFF] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: menuOpen ? "translateY(-1px) rotate(-45deg)" : "translateY(3px) rotate(0deg)",
                }}
              />
            </span>
          </button>
        </nav>
      </header>

      {/* Full height mobile menu (B7) */}
      <div
        id="mobile-navigation-panel"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 md:hidden bg-[#000000]/95 backdrop-blur-xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="h-full flex flex-col justify-between px-6 pt-24 pb-10 max-w-md mx-auto">
          <nav aria-label="Mobile landing navigation" className="flex flex-col gap-4">
            {NAV_LINKS.map((item, idx) => {
              const delayMs = Math.min(idx * 60, 400);
              return (
                <a
                  key={item.id}
                  href={item.href}
                  tabIndex={menuOpen ? 0 : -1}
                  data-open={menuOpen ? "true" : "false"}
                  style={{ transitionDelay: menuOpen ? `${delayMs}ms` : "0ms" }}
                  onClick={() => setMenuOpen(false)}
                  className={`mobile-nav-link landing-focus heading-5 py-2 ${
                    activeSection === item.id ? "text-[#FFFFFF]" : "text-[#A3A3A3] hover:text-[#FFFFFF]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              href="/app"
              tabIndex={menuOpen ? 0 : -1}
              data-open={menuOpen ? "true" : "false"}
              style={{ transitionDelay: menuOpen ? `${Math.min(NAV_LINKS.length * 60, 400)}ms` : "0ms" }}
              onClick={() => setMenuOpen(false)}
              className="mobile-nav-link landing-focus heading-5 py-2 text-[#A3A3A3] hover:text-[#FFFFFF]"
            >
              Open clinical workspace
            </Link>
          </nav>

          <div className="flex flex-col gap-4">
            <Link
              href="/app?view=assess"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="landing-focus landing-press inline-flex items-center justify-center py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] button-md w-full"
            >
              Start clinical assessment
            </Link>
            <p className="caption-4 text-[#A3A3A3]">
              Zero PII clinical decision support for licensed practitioners.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
