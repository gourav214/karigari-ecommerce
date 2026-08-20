"use client";

import { useEffect, useRef, useState } from "react";

/** Runs once when the element scrolls into view. */
function useInView<T extends Element>(margin = "-10% 0px") {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: margin, threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, margin]);

  return { ref, seen };
}

/**
 * A short chain-stitch rule that "sews" itself in — drop-in replacement
 * for a decorative gold rule.
 */
export function StitchRule({ className = "" }: { className?: string }) {
  const { ref, seen } = useInView<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      viewBox="0 0 240 12"
      width="240"
      height="12"
      role="presentation"
      aria-hidden="true"
      className={`stitch-svg block h-3 w-full max-w-[240px] overflow-visible ${className}`}
      data-sewn={seen ? "true" : "false"}
    >
      {/* the loose thread behind the stitch */}
      <path
        d="M2 6 Q30 1 60 6 T118 6 T176 6 T238 6"
        fill="none"
        stroke="var(--gold)"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
      {/* the chain stitch itself */}
      <path
        className="stitch-path"
        d="M2 6 H238"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="9 7"
        pathLength={100}
      />
      <circle className="stitch-knot" cx="238" cy="6" r="2.4" fill="var(--gold)" />
    </svg>
  );
}

const CHAIN_D = `M0 12 ${"a 20 8 0 1 1 40 0 ".repeat(15)}`;

/**
 * Full-width crochet chain that stitches across as it enters the viewport,
 * with a needle-and-thread glint travelling along the loops.
 */
export function StitchDivider({
  className = "",
  label
}: {
  className?: string;
  label?: string;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="mx-auto flex max-w-container items-center gap-6 px-6">
        <svg
          viewBox="0 0 600 24"
          preserveAspectRatio="none"
          role="presentation"
          aria-hidden="true"
          className="stitch-svg h-6 flex-1 overflow-visible"
          data-sewn={seen ? "true" : "false"}
        >
          {/* the working thread */}
          <path d="M0 12 H600" fill="none" stroke="var(--gold)" strokeOpacity="0.2" strokeWidth="1" />
          {/* crochet chain loops */}
          <path
            className="stitch-path stitch-path--slow"
            d={CHAIN_D}
            fill="none"
            stroke="var(--gold)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* needle glint following the chain */}
          <path
            className="stitch-glint"
            d={CHAIN_D}
            fill="none"
            stroke="var(--gold)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="8 992"
            pathLength={1000}
          />
        </svg>
        {label && (
          <span className="shrink-0 text-[0.625rem] uppercase tracking-[0.24em] text-ink-secondary">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/** A single stitched underline that draws on hover/focus of its parent group. */
export function StitchUnderline() {
  return (
    <svg
      viewBox="0 0 120 6"
      preserveAspectRatio="none"
      role="presentation"
      aria-hidden="true"
      className="stitch-underline mt-2 h-1.5 w-full"
    >
      <path
        d="M1 3 H119"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="6 6"
        pathLength={100}
      />
    </svg>
  );
}
