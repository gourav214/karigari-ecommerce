"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Runs once when the element scrolls into view. Fail-safe: if
 * IntersectionObserver isn't available or reduced-motion is on, `armed`
 * stays false and the caller renders its static (fully visible, drawn)
 * state instead of a clipped one waiting on JS. Unlike Reveal.tsx, this
 * does NOT skip elements that are already on-screen at mount — the sew-in
 * animation is the point of this component, including as a first-paint
 * flourish for anything visible immediately (like the hero's rule); the
 * 3-second timeout below is what actually protects against it getting
 * stuck, not skipping the animation pre-emptively. */
function useInView<T extends Element>(margin = "-10% 0px") {
  const ref = useRef<T | null>(null);
  const [armed, setArmed] = useState(false);
  const [seen, setSeen] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return;
    // No reduced-motion check here — this is a small, contained
    // clip-path reveal (a thin line drawing itself in), not large-scale
    // or disorienting motion, so it's kept for everyone. See the comment
    // on the reduced-motion media query in globals.css for the full
    // reasoning on why this site draws that line more narrowly than
    // "disable everything".

    setArmed(true);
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
    const failSafe = setTimeout(() => setSeen(true), 3000);
    return () => {
      io.disconnect();
      clearTimeout(failSafe);
    };
  }, [margin]);

  return { ref, armed, seen };
}

/**
 * A short chain-stitch rule that "sews" itself in — drop-in replacement
 * for a decorative gold rule.
 */
export function StitchRule({ className = "" }: { className?: string }) {
  const { ref, armed, seen } = useInView<SVGSVGElement>();
  return (
    <svg
      ref={ref}
      viewBox="0 0 240 12"
      width="240"
      height="12"
      role="presentation"
      aria-hidden="true"
      className={`stitch-svg block h-3 w-full max-w-[240px] overflow-visible ${className}`}
      data-sewn={!armed ? "static" : seen ? "true" : "false"}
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
  const { ref, armed, seen } = useInView<HTMLDivElement>();
  const sewnState = !armed ? "static" : seen ? "true" : "false";

  // One flanking chain, reused on both sides of the label — shared so both
  // segments animate in together rather than out of sync.
  const chainSvg = (widthClass: string) => (
    <svg
      viewBox="0 0 600 24"
      preserveAspectRatio="none"
      role="presentation"
      aria-hidden="true"
      className={`stitch-svg h-6 min-w-0 ${widthClass} overflow-visible`}
      data-sewn={sewnState}
    >
      <path d="M0 12 H600" fill="none" stroke="var(--gold)" strokeOpacity="0.2" strokeWidth="1" />
      <path
        className="stitch-path stitch-path--slow"
        d={CHAIN_D}
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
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
  );

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Two short flanking lines around a centered label — rather than one
          line spanning the full width with the label stuck off to one
          side, which read as broken/unbalanced on narrow screens. */}
      <div className="mx-auto flex max-w-container items-center gap-4 px-6 sm:gap-6">
        {chainSvg("flex-1")}
        {label && (
          <span className="shrink-0 whitespace-nowrap text-[0.625rem] uppercase tracking-[0.2em] text-ink-secondary sm:tracking-[0.24em]">
            {label}
          </span>
        )}
        {chainSvg("flex-1")}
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
