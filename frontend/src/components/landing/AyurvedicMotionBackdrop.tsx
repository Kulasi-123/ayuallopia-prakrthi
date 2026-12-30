"use client";

import { useEffect, useRef, type RefObject } from "react";

interface AyurvedicMotionBackdropProps {
  stageRef: RefObject<HTMLDivElement | null>;
}

interface PranaNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  rgb: string;
  phase: number;
  featured: boolean;
}

interface RibbonConfig {
  id: string;
  color: string;
  rgb: string;
  baseYRatio: number;
  amplitude: number;
  freqPrimary: number;
  freqSecondary: number;
  speed: number;
  strands: number;
  strandSpread: number;
  scrollShift: number;
}

const DOSHA_RIBBONS: RibbonConfig[] = [
  {
    id: "vata",
    color: "#7C9CBF",
    rgb: "124, 156, 191",
    baseYRatio: 0.27,
    amplitude: 46,
    freqPrimary: 0.0024,
    freqSecondary: 0.0052,
    speed: 0.42,
    strands: 5,
    strandSpread: 11,
    scrollShift: -42,
  },
  {
    id: "pitta",
    color: "#D4A359",
    rgb: "212, 163, 89",
    baseYRatio: 0.52,
    amplitude: 54,
    freqPrimary: 0.002,
    freqSecondary: 0.0044,
    speed: 0.34,
    strands: 6,
    strandSpread: 12,
    scrollShift: 36,
  },
  {
    id: "kapha",
    color: "#52B788",
    rgb: "82, 183, 136",
    baseYRatio: 0.77,
    amplitude: 40,
    freqPrimary: 0.0017,
    freqSecondary: 0.0038,
    speed: 0.26,
    strands: 5,
    strandSpread: 13,
    scrollShift: -28,
  },
];

const NODE_PALETTE = [
  { color: "#7C9CBF", rgb: "124, 156, 191" }, // Vata
  { color: "#D4A359", rgb: "212, 163, 89" },  // Pitta
  { color: "#52B788", rgb: "82, 183, 136" },  // Kapha
];

const ASTROLABE_TICKS = Array.from({ length: 36 }, (_, idx) => idx * 10);
const LOTUS_PETALS = Array.from({ length: 12 }, (_, idx) => idx * 30);

function evaluateRibbonY(
  x: number,
  width: number,
  height: number,
  ribbon: RibbonConfig,
  strandIdx: number,
  t: number,
  scrollProgress: number
): number {
  const centerOffset = strandIdx - (ribbon.strands - 1) / 2;
  const phaseShift = centerOffset * 0.34;
  const normalizedX = x / Math.max(1, width);
  const envelope = 0.65 + 0.35 * Math.sin(normalizedX * Math.PI);
  const baseY =
    height * ribbon.baseYRatio +
    (scrollProgress - 0.5) * ribbon.scrollShift +
    centerOffset * ribbon.strandSpread;

  const primaryWave =
    Math.sin(x * ribbon.freqPrimary + t * ribbon.speed + phaseShift) *
    ribbon.amplitude *
    envelope;
  const secondaryWave =
    Math.sin(x * ribbon.freqSecondary - t * ribbon.speed * 0.68 + phaseShift * 1.4) *
    (ribbon.amplitude * 0.42);
  const breathingDrift =
    Math.cos(normalizedX * Math.PI * 1.5 + t * 0.22 + centerOffset * 0.2) * 14;

  return baseY + primaryWave + secondaryWave + breathingDrift;
}

/**
 * Bespoke Ayurvedic Motion Graphics Background Template:
 * Combines a 60fps HTML5 Canvas (flowing Tridosha harmonic ribbons, traveling optical
 * telemetry beads, calibrated architectural micro-grid, and living botanical constellation)
 * with counter-rotating sacred astrolabe and lotus vector geometry.
 * Automatically pauses when off-screen or hidden, and renders a crisp static frame under
 * prefers-reduced-motion.
 */
export function AyurvedicMotionBackdrop({ stageRef }: AyurvedicMotionBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: PranaNode[] = [];
    let rafId = 0;
    let inView = true;
    let targetScroll = 0;
    let smoothScroll = 0;

    // Deterministic pseudo-random generator for clean, balanced visual distribution
    const createSeededRandom = (seed: number) => {
      let s = seed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    };

    const initNodes = (w: number, h: number) => {
      const rand = createSeededRandom(20261231);
      const count = w < 640 ? 22 : w < 1024 ? 30 : 40;
      nodes = Array.from({ length: count }, (_, idx) => {
        const palette = NODE_PALETTE[idx % NODE_PALETTE.length];
        return {
          x: rand() * w,
          y: rand() * h,
          vx: (rand() - 0.5) * 0.24,
          vy: (rand() - 0.5) * 0.18,
          radius: idx % 5 === 0 ? 2.4 : 1.35 + rand() * 0.85,
          color: palette.color,
          rgb: palette.rgb,
          phase: rand() * Math.PI * 2,
          featured: idx % 5 === 0,
        };
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes(width, height);
    };

    const updateScrollProgress = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = -rect.top / totalScrollable;
      targetScroll = Math.max(0, Math.min(1, progress));
    };

    const drawFrame = (timeSec: number, stepMotion: boolean) => {
      if (width <= 0 || height <= 0) return;

      smoothScroll += (targetScroll - smoothScroll) * 0.06;

      // Clear obsidian canvas
      ctx.clearRect(0, 0, width, height);

      // 1. Calibrated architectural micro-crosshair matrix that subtly responds to wave proximity
      const gridStep = width < 640 ? 80 : 96;
      const gridOffsetY = (smoothScroll * -48) % gridStep;
      const centerRibbon = DOSHA_RIBBONS[1];

      ctx.lineWidth = 0.8;
      for (let gx = gridStep * 0.5; gx < width; gx += gridStep) {
        const waveY = evaluateRibbonY(gx, width, height, centerRibbon, 2, timeSec, smoothScroll);
        for (let gy = gridOffsetY; gy < height + gridStep; gy += gridStep) {
          if (gy < 0 || gy > height) continue;
          const dist = Math.abs(gy - waveY);
          const resonance = Math.max(0, 1 - dist / 150);
          const alpha = 0.1 + resonance * 0.22;
          ctx.strokeStyle =
            resonance > 0.35
              ? `rgba(212, 163, 89, ${alpha.toFixed(3)})`
              : `rgba(82, 82, 82, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(gx - 3, gy);
          ctx.lineTo(gx + 3, gy);
          ctx.moveTo(gx, gy - 3);
          ctx.lineTo(gx, gy + 3);
          ctx.stroke();
        }
      }

      // 2. Flowing multi-strand Tridosha harmonic silk ribbons
      const xStep = width < 640 ? 28 : 22;
      for (const ribbon of DOSHA_RIBBONS) {
        for (let s = 0; s < ribbon.strands; s++) {
          const distFromCenter = Math.abs(s - (ribbon.strands - 1) / 2);
          const isPrimaryStrand = distFromCenter < 0.75;
          const strandAlpha = isPrimaryStrand ? 0.24 : Math.max(0.055, 0.15 - distFromCenter * 0.035);

          ctx.beginPath();
          for (let x = 0; x <= width + xStep; x += xStep) {
            const y = evaluateRibbonY(x, width, height, ribbon, s, timeSec, smoothScroll);
            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.strokeStyle = `rgba(${ribbon.rgb}, ${strandAlpha.toFixed(3)})`;
          ctx.lineWidth = isPrimaryStrand ? 1.25 : 0.75;
          ctx.stroke();
        }

        // 3. Traveling optical telemetry pulses gliding smoothly along each primary ribbon
        const pulseCount = width < 640 ? 2 : 3;
        const primaryStrandIndex = Math.floor(ribbon.strands / 2);
        for (let p = 0; p < pulseCount; p++) {
          const cycle = ((timeSec * (0.045 + p * 0.008) + p / pulseCount) % 1 + 1) % 1;
          const px = cycle * (width + 120) - 60;
          const py = evaluateRibbonY(
            px,
            width,
            height,
            ribbon,
            primaryStrandIndex,
            timeSec,
            smoothScroll
          );

          // Luminous ribbon tail arc
          ctx.beginPath();
          const tailLen = 58;
          for (let tx = 0; tx <= tailLen; tx += 10) {
            const sampleX = px - tx;
            const sampleY = evaluateRibbonY(
              sampleX,
              width,
              height,
              ribbon,
              primaryStrandIndex,
              timeSec,
              smoothScroll
            );
            if (tx === 0) ctx.moveTo(sampleX, sampleY);
            else ctx.lineTo(sampleX, sampleY);
          }
          ctx.strokeStyle = `rgba(${ribbon.rgb}, 0.42)`;
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Outer halo + crisp core bead
          ctx.beginPath();
          ctx.arc(px, py, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ribbon.rgb}, 0.14)`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, 0.85)`;
          ctx.fill();
        }
      }

      // 4. Living botanical constellation nodes & gossamer proximity filaments
      const linkDist = width < 640 ? 115 : 150;
      const linkDistSq = linkDist * linkDist;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (stepMotion) {
          node.x += node.vx + Math.sin(timeSec * 0.35 + node.phase) * 0.08;
          node.y += node.vy + Math.cos(timeSec * 0.28 + node.phase) * 0.06;

          if (node.x < -20) node.x = width + 20;
          if (node.x > width + 20) node.x = -20;
          if (node.y < -20) node.y = height + 20;
          if (node.y > height + 20) node.y = -20;
        }
      }

      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistSq) {
            const proximity = 1 - Math.sqrt(distSq) / linkDist;
            const alpha = proximity * 0.14;
            ctx.strokeStyle = `rgba(${a.rgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const pulse = 0.55 + 0.45 * Math.sin(timeSec * 1.1 + node.phase);
        if (node.featured) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius * 3.4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${node.rgb}, ${(0.12 + pulse * 0.14).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${node.rgb}, ${(0.35 + pulse * 0.4).toFixed(3)})`;
        ctx.fill();
      }
    };

    resize();
    updateScrollProgress();

    // Render initial static frame immediately (and stop here if prefers-reduced-motion)
    drawFrame(1.4, false);

    let scrollRaf: number | null = null;
    const onScroll = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = null;
          updateScrollProgress();
          if (reducedMotion) {
            drawFrame(1.4, false);
          }
        });
      }
    };

    const onResize = () => {
      resize();
      updateScrollProgress();
      drawFrame(1.4, false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (stageRef.current && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
        },
        { rootMargin: "120px 0px" }
      );
      observer.observe(stageRef.current);
    }

    if (!reducedMotion) {
      const startTime = performance.now();
      const tick = (now: number) => {
        if (inView && !document.hidden) {
          const elapsedSec = (now - startTime) / 1000;
          drawFrame(elapsedSec, true);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [stageRef]);

  return (
    <div className="relative w-full h-full bg-[#000000] overflow-hidden select-none">
      {/* Layer 1: Upper-Right Precision Celestial Tridosha Astrolabe */}
      <svg
        viewBox="0 0 520 520"
        aria-hidden="true"
        className="absolute -top-36 -right-36 w-[380px] h-[380px] sm:w-[520px] sm:h-[520px] opacity-30 pointer-events-none"
      >
        <g className="motion-orbit-slow">
          <circle
            cx="260"
            cy="260"
            r="236"
            fill="none"
            stroke="#313131"
            strokeWidth="1"
            strokeDasharray="3 7"
          />
          {ASTROLABE_TICKS.map((deg, idx) => {
            const isMajor = idx % 3 === 0;
            const rad = (deg * Math.PI) / 180;
            const r1 = isMajor ? 214 : 224;
            const r2 = 236;
            return (
              <line
                key={deg}
                x1={(260 + r1 * Math.cos(rad)).toFixed(1)}
                y1={(260 + r1 * Math.sin(rad)).toFixed(1)}
                x2={(260 + r2 * Math.cos(rad)).toFixed(1)}
                y2={(260 + r2 * Math.sin(rad)).toFixed(1)}
                stroke={isMajor ? "#D4A359" : "#313131"}
                strokeOpacity={isMajor ? 0.65 : 0.7}
                strokeWidth={isMajor ? 1.2 : 0.8}
              />
            );
          })}
          {/* Three orbiting elemental markers */}
          <circle cx="260" cy="24" r="4" fill="#7C9CBF" />
          <circle cx="464" cy="378" r="4" fill="#D4A359" />
          <circle cx="56" cy="378" r="4" fill="#52B788" />
        </g>

        <g className="motion-orbit-reverse-slow">
          <circle cx="260" cy="260" r="172" fill="none" stroke="#313131" strokeWidth="1" />
          <polygon
            points="260,88 409,346 111,346"
            fill="none"
            stroke="#D4A359"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <polygon
            points="260,432 409,174 111,174"
            fill="none"
            stroke="#52B788"
            strokeOpacity="0.3"
            strokeWidth="0.9"
          />
        </g>

        <g className="motion-breath-slow">
          <circle cx="260" cy="260" r="96" fill="none" stroke="#7C9CBF" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="260" cy="260" r="34" fill="none" stroke="#D4A359" strokeOpacity="0.4" strokeWidth="1" />
        </g>
      </svg>

      {/* Layer 2: Lower-Left Sacred Botanical Lotus & Ripple Geometry */}
      <svg
        viewBox="0 0 480 480"
        aria-hidden="true"
        className="absolute -bottom-32 -left-32 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] opacity-25 pointer-events-none"
      >
        <g className="motion-orbit-reverse-slow">
          <circle cx="240" cy="240" r="212" fill="none" stroke="#313131" strokeWidth="1" strokeDasharray="2 8" />
          <circle cx="240" cy="240" r="168" fill="none" stroke="#52B788" strokeOpacity="0.35" strokeWidth="1" />
          {LOTUS_PETALS.map((deg) => (
            <ellipse
              key={deg}
              cx="240"
              cy="148"
              rx="22"
              ry="72"
              fill="none"
              stroke={deg % 60 === 0 ? "#D4A359" : "#52B788"}
              strokeOpacity="0.32"
              strokeWidth="0.9"
              transform={`rotate(${deg} 240 240)`}
            />
          ))}
        </g>

        <g className="motion-breath-slow">
          <circle cx="240" cy="240" r="92" fill="none" stroke="#D4A359" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="240" cy="240" r="46" fill="none" stroke="#7C9CBF" strokeOpacity="0.35" strokeWidth="1" />
        </g>
      </svg>

      {/* Layer 3: Live 60fps Harmonic Tridosha Ribbons, Telemetry Pulses & Constellation Field */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}
