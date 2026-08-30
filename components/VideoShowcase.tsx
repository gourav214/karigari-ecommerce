"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

/**
 * Homepage process video. Deliberately built with the simplest, most
 * battle-tested pattern rather than a clever one: the video element is
 * always in the DOM (no IntersectionObserver gating on whether to even
 * render it — that was a second moving part that made three previous
 * attempts at this harder to debug blind, for marginal bandwidth
 * savings on a 2.5MB clip). Autoplay is the native HTML `autoplay`
 * attribute, not an imperative `.play()` call from an effect — browsers'
 * built-in autoplay handling is far more reliable than re-implementing
 * it in JS. The video fades in on the native `onCanPlay` event, which
 * fires whether or not autoplay actually succeeds, so a browser that
 * blocks autoplay still shows the video (paused on its poster frame)
 * with a visible manual play button, instead of silently sitting on a
 * separate static image forever with no way to tell why.
 */
export default function VideoShowcase({
  src,
  poster,
  eyebrow,
  title,
  caption
}: {
  src: string;
  poster: string;
  eyebrow: string;
  title: string;
  caption: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  function retry() {
    setFailed(false);
    setErrorDetail(null);
    setReady(false);
    videoRef.current?.load();
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="relative aspect-video w-full overflow-hidden border border-border bg-primary-dark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt={title} className="absolute inset-0 h-full w-full object-cover" />

        {!failed && (
          <motion.video
            ref={videoRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 h-full w-full object-cover"
            poster={poster}
            muted={muted}
            loop
            playsInline
            autoPlay
            preload="metadata"
            onCanPlay={() => setReady(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={(e) => {
              const err = e.currentTarget.error;
              const detail = err
                ? `Media error code ${err.code}: ${err.message || "no further detail from the browser"}`
                : "unknown error";
              // Full detail goes to the console for debugging — the visitor
              // just sees a plain, non-technical message (see the `failed`
              // block below).
              console.error("[VideoShowcase]", detail, "— src:", src);
              setErrorDetail(detail);
              setFailed(true);
            }}
          >
            <source src={src} type="video/mp4" />
            <track kind="captions" />
          </motion.video>
        )}

        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary-dark/80 p-6 text-center text-white">
            <AlertCircle size={22} aria-hidden="true" />
            <p className="text-sm">This video couldn&apos;t load.</p>
            {errorDetail && <p className="max-w-xs text-xs text-white/70">{errorDetail}</p>}
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 bg-bg px-3 py-1.5 text-xs font-medium text-primary-dark"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {ready && !failed && !playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play video"
            className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/20"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-bg/95 text-primary-dark shadow-lg">
              <Play size={26} className="ml-1" aria-hidden="true" />
            </span>
          </button>
        )}

        {ready && !failed && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/50 to-transparent p-4">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
              className="flex h-10 w-10 items-center justify-center bg-bg/90 text-primary-dark transition-transform hover:scale-105 active:scale-95"
            >
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute video" : "Mute video"}
              className="flex h-10 w-10 items-center justify-center bg-bg/90 text-primary-dark transition-transform hover:scale-105 active:scale-95"
            >
              {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 text-center">
        <span className="eyebrow justify-center">{eyebrow}</span>
        <p className="mt-1 font-heading text-lg text-primary-dark">{title}</p>
        <p className="mt-1 text-sm text-ink-secondary">{caption}</p>
      </div>
    </div>
  );
}
