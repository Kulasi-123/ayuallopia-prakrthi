"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";

interface BackdropScene {
  id: string;
  src: string;
  label: string;
}

const BACKDROP_SCENES: BackdropScene[] = [
  {
    id: "shirodhara",
    src: "/images/landing/bg-ayurveda-treatment.jpg",
    label: "Shirodhara therapy",
  },
  {
    id: "nadi-pariksha",
    src: "/images/landing/bg-nadi-pariksha.jpg",
    label: "Nadi Pariksha diagnosis",
  },
  {
    id: "abhyanga",
    src: "/images/landing/bg-abhyanga.jpg",
    label: "Abhyanga oil therapy",
  },
  {
    id: "yoga",
    src: "/images/landing/bg-ayurveda-yoga.jpg",
    label: "Yoga and Pranayama",
  },
  {
    id: "pinda-sweda",
    src: "/images/landing/bg-herbal-potli.jpg",
    label: "Pinda Sweda bolus therapy",
  },
];

export function CommonBackgroundSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inEditorialStage, setInEditorialStage] = useState(false);

  // Hide photo slideshow pill and pause cycling once the "Why we built this" motion-graphics stage covers the viewport
  useEffect(() => {
    let rafId: number | null = null;

    const checkStage = () => {
      rafId = null;
      const stage = document.getElementById("editorial-motion-stage");
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const entered = rect.top <= window.innerHeight * 0.45;
      setInEditorialStage((prev) => (prev === entered ? prev : entered));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(checkStage);
      }
    };

    checkStage();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (paused || inEditorialStage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BACKDROP_SCENES.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [paused, inEditorialStage]);

  const currentScene = BACKDROP_SCENES[activeIndex];

  return (
    <>
      {/* Fixed 5 scene atmospheric backdrop crossfading every 3 seconds */}
      <div
        aria-hidden="true"
        className="fixed inset-0 h-[100dvh] z-0 pointer-events-none overflow-hidden bg-[#000000]"
      >
        {BACKDROP_SCENES.map((scene, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={scene.id}
              className="bg-scene-layer transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCurrent ? 0.68 : 0,
                transform: isCurrent ? "scale(1)" : "scale(1.04)",
              }}
            >
              {/* Soft ambient fill shown only on portrait tablet/phone screens so full 16:9 scenes blend seamlessly */}
              <img
                src={scene.src}
                alt=""
                className="bg-scene-ambient"
              />
              {/* Main scene: full-bleed cover on desktop/landscape, uncropped contain with soft edge blend on portrait phone/tablet */}
              <img
                src={scene.src}
                alt=""
                className={`bg-scene-main ${
                  idx % 2 === 0 ? "ken-burns-bg" : "ken-burns-b"
                }`}
              />
            </div>
          );
        })}
        {/* Flat dark obsidian scrim for guaranteed text legibility */}
        <div className="absolute inset-0 bg-[#000000]/25" />
      </div>

      {/* Subtle ambient scene indicator & pause toggle (visible only in Hero & Carousel zone) */}
      <div
        aria-label="Background therapy scene controls"
        aria-hidden={inEditorialStage || undefined}
        className={`hidden sm:inline-flex fixed bottom-4 left-4 z-40 items-center gap-2 p-2 rounded-2xl bg-[#181818]/85 backdrop-blur-md border border-[#313131] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inEditorialStage ? "opacity-0 translate-y-2 pointer-events-none" : "opacity-100 translate-y-0"
        }`}
      >
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Resume background slideshow" : "Pause background slideshow"}
          className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] text-[#D4D4D4] hover:text-[#FFFFFF] cursor-pointer"
        >
          {paused ? (
            <Play size={14} weight="fill" aria-hidden="true" />
          ) : (
            <Pause size={14} weight="fill" aria-hidden="true" />
          )}
        </button>

        <div className="pr-2 flex flex-col">
          <span className="caption-3 text-[#FFFFFF]">{currentScene.label}</span>
          <span className="caption-5 text-[#A3A3A3] landing-mono">
            0{activeIndex + 1} / 0{BACKDROP_SCENES.length}
          </span>
        </div>
      </div>
    </>
  );
}
