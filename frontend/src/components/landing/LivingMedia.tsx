"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Leaf,
  Pause,
  Play,
  Sparkle,
  X,
} from "@phosphor-icons/react";

interface LivingMediaFrameProps {
  src: string;
  alt: string;
  eyebrow: string;
  caption: string;
  variant?: "a" | "b";
  aspectClass?: string;
}

/**
 * Editorial moving photograph frame:
 * Combines GPU composited Ken Burns drift with a rAF throttled scroll parallax shift
 * using only transform and opacity, respecting prefers-reduced-motion.
 */
export function LivingMediaFrame({
  src,
  alt,
  eyebrow,
  caption,
  variant = "a",
  aspectClass = "aspect-[16/9]",
}: LivingMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId: number | null = null;

    const updateParallax = () => {
      rafId = null;
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const centerProgress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
      const clamped = Math.max(-1, Math.min(1, centerProgress));
      const nextY = Math.round(clamped * 18);
      setParallaxY((prev) => (prev === nextY ? prev : nextY));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <figure
      ref={frameRef}
      className="group rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-3 flex flex-col gap-3"
    >
      {/* Nested radius: outer 24px - 12px padding = 12px (rounded-xl) */}
      <div className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#131209] border border-[#313131]`}>
        <div
          className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover ${variant === "a" ? "ken-burns-a" : "ken-burns-b"}`}
          />
        </div>

        <div className="absolute top-3 left-3 inline-flex items-center gap-2 py-1 px-3 rounded-lg bg-[#181818]/90 backdrop-blur-md border border-[#313131] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
          <Leaf size={14} weight="fill" className="text-[#52B788]" aria-hidden="true" />
          <span className="caption-3 text-[#FFFFFF] landing-mono">{eyebrow}</span>
        </div>
      </div>

      <figcaption className="px-2 pb-1 flex items-center justify-between gap-4">
        <span className="caption-2 text-[#A3A3A3]">{caption}</span>
        <span className="caption-5 text-[#D4A359] landing-mono shrink-0">Visual guide</span>
      </figcaption>
    </figure>
  );
}

interface HeroReelSlide {
  id: string;
  src: string;
  alt: string;
  label: string;
  note: string;
}

const HERO_REEL_SLIDES: HeroReelSlide[] = [
  {
    id: "apothecary",
    src: "/images/modern-ayurveda/06-29-lakshana-botanical-evidence.svg",
    alt: "Modernized Ayurveda diagnostic matrix displaying 20 anatomical specimen wells and 9 lifestyle modifier facets projecting luminous optical threads into a triple-frond emerald botanical crown on dark obsidian",
    label: "Natural body signs",
    note: "29 simple body and lifestyle clues",
  },
  {
    id: "tridosha",
    src: "/images/modern-ayurveda/07-pure-dual-dosha-equilibrium.svg",
    alt: "Hexagonal sacred lotus mandala suspending three pure dosha glass orbs in slate blue, saffron gold, and emerald alternating with three dual-tone orbiting spheres around an equilibrium core",
    label: "Six body types",
    note: "Pure and mixed balance across Vata, Pitta, and Kapha",
  },
  {
    id: "laboratory",
    src: "/images/modern-ayurveda/08-brier-calibration-shap-clarity.svg",
    alt: "Backlit emerald botanical leaf feeding optical light through a glass-box crystal prism into a calibrated diagonal Brier reliability curve paired with ten diverging Marginal SHAP glass attribution bars",
    label: "Clear AI explanations",
    note: "Tested accuracy with clear reasons for every result",
  },
];

/**
 * Crossfading living photographic showcase for the Hero section.
 * Uses opacity and subtle transform transitions only on the base curve.
 */
export function HeroEditorialReel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_REEL_SLIDES.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_REEL_SLIDES[activeIndex];

  return (
    <div className="rounded-2xl bg-[#181818]/90 backdrop-blur-sm border border-[#313131] p-2 flex flex-col gap-2">
      {/* Nested radius: 16px - 8px = 8px (rounded-lg) */}
      <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden bg-[#131209] border border-[#313131]">
        {HERO_REEL_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCurrent ? 1 : 0,
                transform: isCurrent ? "scale(1)" : "scale(1.05)",
                pointerEvents: isCurrent ? "auto" : "none",
              }}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className={`w-full h-full object-cover ${idx % 2 === 0 ? "ken-burns-a" : "ken-burns-b"}`}
              />
            </div>
          );
        })}

        <div className="absolute top-2 left-2 inline-flex items-center gap-2 py-1 px-2 rounded-md bg-[#181818]/90 backdrop-blur-md border border-[#313131]">
          <Sparkle size={12} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
          <span className="caption-4 text-[#FFFFFF]">{activeSlide.label}</span>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Resume editorial motion reel" : "Pause editorial motion reel"}
          className="landing-focus landing-press absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#181818]/90 backdrop-blur-md border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] cursor-pointer"
        >
          {paused ? (
            <Play size={12} weight="fill" aria-hidden="true" />
          ) : (
            <Pause size={12} weight="fill" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Controls & caption bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
        <p className="caption-4 text-[#D4D4D4]">{activeSlide.note}</p>
        <div className="flex items-center gap-1" role="tablist" aria-label="Choose editorial visual">
          {HERO_REEL_SLIDES.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`View ${slide.label}`}
                onClick={() => setActiveIndex(idx)}
                className={`landing-focus landing-press py-1 px-2 rounded-md caption-5 cursor-pointer ${
                  isCurrent
                    ? "bg-[#FFFFFF] text-[#000000]"
                    : "bg-[#272727] text-[#A3A3A3] hover:text-[#FFFFFF]"
                }`}
              >
                0{idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface KineticPlate {
  id: string;
  src: string;
  alt: string;
  title: string;
  meta: string;
  description: string;
  highlights: string[];
}

const KINETIC_PLATES: KineticPlate[] = [
  {
    id: "body-traits",
    src: "/images/modern-ayurveda/01-shareera-lakshana.svg",
    alt: "Vitruvian anatomical silhouette mapping twenty luminous Shareera Lakshana constitutional nodes with radial Nadi pulse rings, optical scan beam, and Tulsi botanicals on dark obsidian",
    title: "Body traits",
    meta: "20 natural body signs",
    description:
      "Your body carries natural clues you are born with, like your build, skin feel, hair, and digestion. AyuAllopia checks 20 core traits alongside 9 daily habits so a stressful week never hides your real type.",
    highlights: [
      "Separates natural body traits from temporary habits",
      "Covers frame, skin, sleep, appetite, and daily energy",
      "Simple everyday questions anyone can answer",
    ],
  },
  {
    id: "six-body-types",
    src: "/images/modern-ayurveda/02-tridosha-synthesis.svg",
    alt: "Three luminous glass elemental orbs representing Vata air waves, Pitta solar radiance, and Kapha botanical geometry converging into a central faceted glass synthesis prism",
    title: "Six body types",
    meta: "Pure and mixed types",
    description:
      "Most people are not just one single type. AyuAllopia checks all three pure types (Vata, Pitta, and Kapha) plus the three mixed types (Vata Pitta, Pitta Kapha, and Vata Kapha) so your real balance is clear.",
    highlights: [
      "Finds both pure types and rare mixed combinations",
      "Shows clear percentages for Vata, Pitta, and Kapha",
      "Built for the 60% of people with a mixed balance",
    ],
  },
  {
    id: "trusted-herbs",
    src: "/images/modern-ayurveda/05-slamc-materia-medica.svg",
    alt: "Classical Sri Lankan palm-leaf Ola manuscript plates bound in brass at the center of a fiber-optic botanical knowledge graph linking six glass specimen dishes",
    title: "Trusted herbs",
    meta: "Safe care guides",
    description:
      "Every food, routine, herb, and yoga tip comes straight from trusted Ayurvedic texts and World Health Organization guides. No chatbot invents advice, so every suggestion stays safe and grounded.",
    highlights: [
      "Food, daily routine, herb, and yoga tips in one place",
      "Pulled only from approved Ayurvedic and WHO sources",
      "Zero made up advice from chatbots",
    ],
  },
  {
    id: "easy-steps",
    src: "/images/modern-ayurveda/11-practitioner-workflow.svg",
    alt: "Three-stage luminous clinical workflow moving from a five-domain Trividha Pariksha intake dial through a vibrant five-ring consensus core to an emerald-and-gold clinician sign-off shield",
    title: "Easy steps",
    meta: "Quick guided check",
    description:
      "Finish the full check in about three minutes across five short steps. Your result appears right away with plain reasons behind your score and an optional doctor review step for clinics.",
    highlights: [
      "Takes around three minutes from start to finish",
      "Instant breakdown of your top 10 body clues",
      "Easy for everyday users and fast for doctors",
    ],
  },
  {
    id: "tested-accuracy",
    src: "/images/modern-ayurveda/04-calibrated-benchmarks.svg",
    alt: "Five aligned borosilicate laboratory flasks with brass collars and luminous botanical extracts intersected by an optical calibration laser beam before a glowing Macro AUROC curve",
    title: "Tested accuracy",
    meta: "Verified on 1,200 records",
    description:
      "Five independent AI models check your answers together and show how strongly they agree. Audited across 1,200 real records, it reaches 80% accuracy on brand new people it has never seen before.",
    highlights: [
      "Five AI models vote together on every result",
      "80% accuracy on brand new unseen profiles",
      "75% detection accuracy on rare mixed body types",
    ],
  },
  {
    id: "private-history",
    src: "/images/modern-ayurveda/03-vikriti-continuity.svg",
    alt: "Longitudinal Tridosha trajectory waves stabilizing above a hammered-bronze vessel, glass pipette droplet, concentric glowing ripples, and a dewy medicinal leaf",
    title: "Private history",
    meta: "No personal info saved",
    description:
      "Track how seasons, food, and routines shift your balance over return visits without sharing who you are. Records are stored locally under an anonymous code with zero personal details.",
    highlights: [
      "No account, name, phone number, or email needed",
      "Tracks balance changes over time with a private code",
      "Built around strict privacy protection standards",
    ],
  },
];

/**
 * Interactive Ayurvedic feature carousel strip:
 * - Smooth rAF auto scroll with seamless infinite loop
 * - Manual Left/Right arrow buttons, mouse drag, trackpad scroll, and native finger touch swipe on phones/tablets
 * - Click/tap any feature box to open a detailed description popup modal
 */
export function BotanicalKineticStrip() {
  const repeated = [...KINETIC_PLATES, ...KINETIC_PLATES, ...KINETIC_PLATES];
  const scrollerRef = useRef<HTMLDivElement>(null);

  const isHoveringRef = useRef(false);
  const isTouchingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const pauseUntilRef = useRef(0);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const selectedPlate = selectedIndex !== null ? KINETIC_PLATES[selectedIndex] : null;

  // Start at the middle copy so users can immediately swipe or scroll left OR right infinitely
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const initScroll = () => {
      const oneSet = el.scrollWidth / 3;
      if (oneSet > 0 && el.scrollLeft < oneSet * 0.5) {
        el.scrollLeft = oneSet;
      }
    };
    initScroll();
    const rafId = window.requestAnimationFrame(initScroll);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Seamless rAF auto scroll that pauses cleanly during hover, touch, drag, arrow scroll, or modal open
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      const canAutoScroll =
        !isHoveringRef.current &&
        !isTouchingRef.current &&
        !isDraggingRef.current &&
        selectedIndex === null &&
        now >= pauseUntilRef.current;

      if (canAutoScroll) {
        const oneSet = el.scrollWidth / 3;
        if (oneSet > 0) {
          carry += (dt / 1000) * 34; // ~34px per second smooth editorial drift
          const step = Math.floor(carry);
          if (step >= 1) {
            carry -= step;
            let next = el.scrollLeft + step;
            if (next >= oneSet * 2) {
              next -= oneSet;
            } else if (next < oneSet * 0.25) {
              next += oneSet;
            }
            el.scrollLeft = next;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedIndex]);

  // Modal keyboard controls (Escape to close, Left/Right arrows to browse features) + body scroll lock
  useEffect(() => {
    if (selectedIndex === null) return;

    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % KINETIC_PLATES.length
        );
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + KINETIC_PLATES.length) % KINETIC_PLATES.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex]);

  const handleArrowScroll = useCallback((direction: "prev" | "next") => {
    const el = scrollerRef.current;
    if (!el) return;

    const oneSet = el.scrollWidth / 3;
    const cardStep = 336;
    pauseUntilRef.current = performance.now() + 2600;

    if (oneSet > 0) {
      if (direction === "prev" && el.scrollLeft < oneSet * 0.5) {
        el.scrollLeft += oneSet;
      } else if (direction === "next" && el.scrollLeft >= oneSet * 2) {
        el.scrollLeft -= oneSet;
      }
    }

    el.scrollBy({
      left: direction === "next" ? cardStep : -cardStep,
      behavior: "smooth",
    });
  }, []);

  const handleNativeScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const oneSet = el.scrollWidth / 3;
    if (oneSet <= 0) return;

    // Re-center silently when not actively mid-touch so native iOS/Android momentum stays smooth
    if (!isTouchingRef.current && !isDraggingRef.current) {
      if (el.scrollLeft >= oneSet * 2 + 40) {
        el.scrollLeft -= oneSet;
      } else if (el.scrollLeft <= oneSet * 0.2) {
        el.scrollLeft += oneSet;
      }
    }
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // Let phones & tablets use native finger touch momentum scrolling without JS drag interference
    if (event.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || event.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;

    const deltaX = event.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 6) {
      dragMovedRef.current = true;
    }
    el.scrollLeft = dragStartScrollRef.current - deltaX;
  };

  const endMouseDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setDragging(false);
    pauseUntilRef.current = performance.now() + 1800;
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 80);
  };

  const handleCardActivate = (plateIndex: number) => {
    if (dragMovedRef.current) return;
    setSelectedIndex(plateIndex);
  };

  return (
    <section
      aria-label="Inside the project feature carousel"
      className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="caption-3 text-[#D4A359] landing-mono">Inside the project</p>
          <p className="caption-5 text-[#A3A3A3]">
            Swipe, drag, or use arrows to browse · Tap any card for details
          </p>
        </div>

        {/* Compact mobile/tablet controls in header for easy thumb reach */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => handleArrowScroll("prev")}
            aria-label="Scroll features left"
            className="landing-focus landing-press inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#181818] border border-[#313131] text-[#FFFFFF] hover:bg-[#272727] cursor-pointer"
          >
            <CaretLeft size={16} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleArrowScroll("next")}
            aria-label="Scroll features right"
            className="landing-focus landing-press inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#181818] border border-[#313131] text-[#FFFFFF] hover:bg-[#272727] cursor-pointer"
          >
            <CaretRight size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Flanking left & right scroll buttons + manual touch & mouse scrollable track */}
      <div className="relative flex items-center gap-3">
        <button
          type="button"
          onClick={() => handleArrowScroll("prev")}
          aria-label="Scroll features left"
          className="landing-focus landing-press hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#181818]/90 backdrop-blur-md border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] shrink-0 cursor-pointer"
        >
          <CaretLeft size={18} weight="bold" aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          onMouseEnter={() => {
            isHoveringRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveringRef.current = false;
            endMouseDrag();
          }}
          onTouchStart={() => {
            isTouchingRef.current = true;
            pauseUntilRef.current = performance.now() + 2600;
          }}
          onTouchEnd={() => {
            isTouchingRef.current = false;
            pauseUntilRef.current = performance.now() + 2400;
          }}
          onTouchCancel={() => {
            isTouchingRef.current = false;
            pauseUntilRef.current = performance.now() + 1800;
          }}
          onWheel={() => {
            pauseUntilRef.current = performance.now() + 2200;
          }}
          onScroll={handleNativeScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endMouseDrag}
          onPointerCancel={endMouseDrag}
          className={`kinetic-strip-viewport flex-1 overflow-x-auto rounded-2xl select-none ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <div className="flex w-max gap-4 py-1">
            {repeated.map((plate, index) => {
              const baseIdx = index % KINETIC_PLATES.length;
              const isPrimaryCopy =
                index >= KINETIC_PLATES.length && index < KINETIC_PLATES.length * 2;
              const isDuplicate = !isPrimaryCopy;

              return (
                <button
                  key={`${plate.id}-${index}`}
                  type="button"
                  aria-hidden={isDuplicate || undefined}
                  tabIndex={isDuplicate ? -1 : 0}
                  onClick={() => handleCardActivate(baseIdx)}
                  className="group landing-focus landing-press w-72 sm:w-80 shrink-0 rounded-2xl bg-[#181818]/90 backdrop-blur-sm border border-[#313131] hover:border-[#D4A359] p-2 flex flex-col gap-3 text-left cursor-pointer"
                >
                  {/* Nested radius: 16px - 8px = 8px (rounded-lg) */}
                  <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden bg-[#131209] border border-[#313131]">
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 pointer-events-none"
                    />
                    <span className="absolute bottom-2 right-2 py-0.5 px-2 rounded-md bg-[#181818]/90 backdrop-blur-md border border-[#313131] caption-5 text-[#D4A359] landing-mono">
                      Read more
                    </span>
                  </div>
                  <div className="px-2 pb-2 flex items-center justify-between gap-2">
                    <span className="title-4 text-[#FFFFFF]">{plate.title}</span>
                    <span className="caption-5 text-[#A3A3A3] landing-mono">{plate.meta}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleArrowScroll("next")}
          aria-label="Scroll features right"
          className="landing-focus landing-press hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#181818]/90 backdrop-blur-md border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] shrink-0 cursor-pointer"
        >
          <CaretRight size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Feature description popup modal */}
      {selectedPlate && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="feature-modal-title"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/85 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="landing-modal-card w-full max-w-lg rounded-3xl bg-[#181818] border border-[#313131] p-3 flex flex-col gap-3 my-auto"
          >
            {/* Outer 24px (rounded-3xl) - 12px (p-3) = 12px (rounded-xl) */}
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#131209] border border-[#313131]">
              <img
                src={selectedPlate.src}
                alt={selectedPlate.alt}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 inline-flex items-center gap-2 py-1 px-3 rounded-lg bg-[#181818]/90 backdrop-blur-md border border-[#313131]">
                <Sparkle size={13} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
                <span className="caption-4 text-[#FFFFFF] landing-mono">{selectedPlate.meta}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close feature details"
                className="landing-focus landing-press absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#181818]/90 backdrop-blur-md border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] cursor-pointer"
              >
                <X size={14} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="px-3 pt-1 pb-2 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 id="feature-modal-title" className="heading-5 text-[#FFFFFF]">
                    {selectedPlate.title}
                  </h3>
                  <span className="caption-5 text-[#D4A359] landing-mono">
                    0{selectedIndex + 1} / 0{KINETIC_PLATES.length}
                  </span>
                </div>
                <p className="body-5 text-[#D4D4D4]">{selectedPlate.description}</p>
              </div>

              <ul className="rounded-xl bg-[#131209] border border-[#313131] p-3 flex flex-col gap-2">
                {selectedPlate.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle
                      size={16}
                      weight="fill"
                      className="text-[#52B788] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="caption-2 text-[#D4D4D4]">{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + KINETIC_PLATES.length) % KINETIC_PLATES.length
                      )
                    }
                    aria-label="Previous feature"
                    className="landing-focus landing-press inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#FFFFFF] hover:bg-[#313131] cursor-pointer"
                  >
                    <CaretLeft size={16} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % KINETIC_PLATES.length)
                    }
                    aria-label="Next feature"
                    className="landing-focus landing-press inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#FFFFFF] hover:bg-[#313131] cursor-pointer"
                  >
                    <CaretRight size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>

                <Link
                  href="/app?view=assess"
                  onClick={() => setSelectedIndex(null)}
                  className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm"
                >
                  <span>Start free assessment</span>
                  <ArrowRight size={14} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Kinetic sacred geometry Tridosha orbital visual (pure SVG transform & opacity only).
 */
export function TridoshaOrbitVisual() {
  return (
    <div
      className="rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col items-center justify-center gap-4"
      aria-label="Animated Tridosha orbital geometry showing Vata, Pitta, and Kapha balance"
    >
      <svg viewBox="0 0 280 280" className="w-full max-w-[260px] h-auto" role="img" aria-hidden="true">
        <g className="orbit-cw">
          <circle
            cx="140"
            cy="140"
            r="116"
            fill="none"
            stroke="#313131"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          <circle cx="140" cy="24" r="5" fill="#7C9CBF" />
          <circle cx="240" cy="198" r="5" fill="#D4A359" />
          <circle cx="40" cy="198" r="5" fill="#52B788" />
        </g>

        <g className="orbit-ccw">
          <circle cx="140" cy="140" r="84" fill="none" stroke="#313131" strokeWidth="1" />
          <polygon
            points="140,56 213,182 67,182"
            fill="none"
            stroke="#D4A359"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>

        <g className="breath-node">
          <circle cx="140" cy="140" r="44" fill="#1F1F1F" stroke="#313131" strokeWidth="1.2" />
          <circle cx="140" cy="140" r="14" fill="#D4A359" fillOpacity="0.25" />
          <circle cx="140" cy="140" r="5" fill="#FFFFFF" />
        </g>
      </svg>

      <div className="grid grid-cols-3 gap-2 w-full">
        {[
          { name: "Vata", role: "Air and space", color: "#7C9CBF" },
          { name: "Pitta", role: "Fire and energy", color: "#D4A359" },
          { name: "Kapha", role: "Earth and stability", color: "#52B788" },
        ].map((item) => (
          <div
            key={item.name}
            className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex flex-col items-center text-center gap-1"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="title-5 text-[#FFFFFF]">{item.name}</span>
            <span className="caption-5 text-[#A3A3A3]">{item.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
