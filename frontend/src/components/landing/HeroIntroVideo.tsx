"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowsOutSimple,
  FilmStrip,
  Pause,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  X,
} from "@phosphor-icons/react";

const VIDEO_SRC = "/videos/ayuallopia-intro.mp4?v=2";
const POSTER_SRC = "/videos/ayuallopia-intro-poster.jpg?v=2";

/**
 * Compact introductory video card styled to sit cleanly alongside the
 * calibrating diagnostic preview without obscuring the background scene.
 * Includes inline play/pause, audio toggle, and a cinema lightbox player.
 */
export function HeroIntroVideo() {
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Pause inline preview when expanded cinema modal opens; handle Escape close
  useEffect(() => {
    const video = inlineVideoRef.current;
    if (!expanded) return;

    video?.pause();
    setPlaying(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  const handlePlay = () => {
    const video = inlineVideoRef.current;
    if (!video) return;
    video.muted = muted;
    video
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  const togglePlay = () => {
    const video = inlineVideoRef.current;
    if (!video) return;
    if (video.paused) {
      handlePlay();
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = inlineVideoRef.current;
    if (!video) return;
    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  };

  return (
    <>
      <aside
        aria-label="AyuAllopia introductory video"
        className="w-full rounded-3xl bg-[#181818]/85 backdrop-blur-md border border-[#313131] p-3 flex flex-col gap-3"
      >
        {/* Header strip — nested radius: 24px - 12px = 12px (rounded-xl) */}
        <div className="flex items-center justify-between gap-2 px-2 pt-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#131209] border border-[#313131] text-[#D4A359] shrink-0">
              <FilmStrip size={16} weight="bold" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="title-4 text-[#FFFFFF] truncate">Quick video guide</p>
              <p className="caption-5 text-[#A3A3A3] landing-mono truncate">
                00:29 · See how it works
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Expand introductory video in full view"
            title="Watch full view"
            className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] cursor-pointer shrink-0"
          >
            <ArrowsOutSimple size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Large 16:9 Landscape Video Frame */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#000000] border border-[#313131]">
          <video
            ref={inlineVideoRef}
            src={VIDEO_SRC}
            poster={POSTER_SRC}
            muted={muted}
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="w-full h-full object-cover"
          />

          {/* Centered YouTube-style Play Button Overlay (shown whenever paused) */}
          {!playing && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#000000]/25 pointer-events-none">
              <button
                type="button"
                onClick={handlePlay}
                aria-label="Play introductory video"
                className="pointer-events-auto landing-focus landing-press inline-flex items-center justify-center w-16 h-12 sm:w-20 sm:h-12 rounded-2xl bg-[#181818]/90 hover:bg-[#FFFFFF] text-[#FFFFFF] hover:text-[#000000] border border-[#313131] hover:border-[#FFFFFF] backdrop-blur-md transition-[transform,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 cursor-pointer"
              >
                <Play size={24} weight="fill" className="translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Compact inline controls */}
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 p-1 rounded-lg bg-[#181818]/90 backdrop-blur-md border border-[#313131]">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause introductory video" : "Play introductory video"}
              className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#272727] text-[#FFFFFF] hover:bg-[#313131] cursor-pointer"
            >
              {playing ? (
                <Pause size={14} weight="fill" aria-hidden="true" />
              ) : (
                <Play size={14} weight="fill" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute introductory video" : "Mute introductory video"}
              className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#272727] text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#313131] cursor-pointer"
            >
              {muted ? (
                <SpeakerSlash size={14} weight="fill" aria-hidden="true" />
              ) : (
                <SpeakerHigh size={14} weight="fill" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Footer cue */}
        <div className="flex items-center justify-between gap-2 px-2 pb-1">
          <span className="caption-4 text-[#D4D4D4] truncate">
            A short look at how AyuAllopia works
          </span>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="landing-focus caption-4 text-[#D4A359] hover:text-[#FFFFFF] landing-mono shrink-0 cursor-pointer"
          >
            Watch full video
          </button>
        </div>
      </aside>

      {/* Cinema modal lightbox for full unmuted viewing */}
      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AyuAllopia introductory video full player"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/85 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-4xl rounded-3xl bg-[#181818] border border-[#313131] p-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-4 px-2 pt-1">
              <div className="flex items-center gap-2">
                <FilmStrip size={16} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
                <p className="title-4 text-[#FFFFFF]">How AyuAllopia works</p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close full video player"
                className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X size={14} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="w-full aspect-video rounded-xl overflow-hidden bg-[#000000] border border-[#313131]">
              <video
                src={VIDEO_SRC}
                poster={POSTER_SRC}
                autoPlay
                controls
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
