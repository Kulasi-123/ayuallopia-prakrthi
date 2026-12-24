"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal({ children, className = "", delayMs = 0 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`scroll-reveal ${className}`}
    >
      {children}
    </div>
  );
}

interface TaglineRevealProps {
  lines: string[];
}

export function TaglineReveal({ lines }: TaglineRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const allWords = lines.flatMap((line, lineIndex) =>
    line.split(" ").map((word, wordIndex) => ({
      word,
      lineIndex,
      wordIndex,
    }))
  );
  const totalWords = allWords.length;
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setActiveCount(totalWords);
      return;
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      const startTrigger = viewportHeight * 0.85;
      const endTrigger = viewportHeight * 0.28;
      const rawProgress = (startTrigger - rect.top) / (startTrigger - endTrigger + rect.height * 0.35);
      const clamped = Math.max(0, Math.min(1, rawProgress));
      const nextCount = Math.round(clamped * totalWords);
      setActiveCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [totalWords]);

  let runningIndex = 0;

  return (
    <div ref={containerRef} className="max-w-[680px] mx-auto text-center">
      <p className="landing-tagline-title text-[#FFFFFF]">
        {lines.map((line, lineIdx) => {
          const words = line.split(" ");
          return (
            <span key={lineIdx} className="block mb-2 last:mb-0">
              {words.map((word, wordIdx) => {
                const currentIdx = runningIndex;
                runningIndex += 1;
                const isActive = currentIdx < activeCount;
                return (
                  <span
                    key={`${lineIdx}-${wordIdx}`}
                    data-active={isActive ? "true" : "false"}
                    className="tagline-word mr-2 last:mr-0"
                  >
                    {word}
                  </span>
                );
              })}
            </span>
          );
        })}
      </p>
    </div>
  );
}
