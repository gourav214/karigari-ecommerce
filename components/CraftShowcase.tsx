"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface ShowcasePhase {
  src: string;
  alt: string;
  eyebrow: string;
  caption: string;
}

/**
 * Auto-playing, looping "before / after" showcase — crossfades between a
 * fixed sequence of photos (e.g. mid-stitch → finished piece) once it
 * scrolls into view. Pauses when scrolled away or the tab is hidden, and
 * respects prefers-reduced-motion by simply holding on the last frame.
 *
 * Fully responsive: the frame is a fixed aspect ratio (not a fixed pixel
 * size), so it scales cleanly from a phone up through tablet and desktop.
 */
export default function CraftShowcase({
  phases,
  intervalMs = 3200
}: {
  phases: ShowcasePhase[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reducedMotion || phases.length < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % phases.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [inView, reducedMotion, intervalMs, phases.length]);

  const activeIndex = reducedMotion ? phases.length - 1 : index;

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-md sm:max-w-lg lg:max-w-xl">
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-border bg-surface-hover">
        {phases.map((phase, i) => (
          <div
            key={phase.src}
            aria-hidden={i !== activeIndex}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${
              i === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={phase.src}
              alt={phase.alt}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 32rem"
              priority={i === 0}
              className="object-cover"
            />
          </div>
        ))}

        {/* Progress dots — also give a real-time cue for screen-reader-off sighted users */}
        {phases.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
            {phases.map((phase, i) => (
              <span
                key={phase.src}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === activeIndex ? "w-6 bg-secondary" : "w-1.5 bg-bg/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Caption crossfades with the image, one live region so screen readers announce the change once */}
      <div className="relative mt-4 min-h-[3.5rem] text-center" aria-live="polite">
        {phases.map((phase, i) => (
          <div
            key={phase.src}
            className={`absolute inset-x-0 transition-opacity duration-700 ${
              i === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <span className="eyebrow justify-center">{phase.eyebrow}</span>
            <p className="mt-1 font-heading text-lg text-primary-dark">{phase.caption}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
