"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Scroll-triggered fade-up, built fail-safe: content defaults to fully
 * visible. It is ONLY hidden if JS has already confirmed (a) the browser
 * supports IntersectionObserver, (b) the user hasn't asked for reduced
 * motion, AND (c) the element actually starts below the fold — at which
 * point we know we can reveal it later, so it's safe to hide it now.
 *
 * If hydration is slow, fails, or JS never runs at all, the server-rendered
 * HTML already has the content visible — worst case is "no animation",
 * never "the page is blank". (An earlier version defaulted to hidden and
 * relied on an effect to reveal it, which meant any hydration hiccup left
 * whole sections permanently invisible — that's the bug this replaces.)
 */
export default function Reveal({
  children,
  delay = 0,
  className = ""
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") return; // unsupported — stay visible
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // stay visible

    const rect = node.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (alreadyInView) return; // already on screen at load — nothing to animate, stay visible

    setShown(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    observer.observe(node);

    // Absolute last-resort safety net: if for any reason the observer
    // never fires (edge cases in some embedded/iframe contexts), don't
    // leave the section hidden forever.
    const failSafe = setTimeout(() => setShown(true), 3000);

    return () => {
      observer.disconnect();
      clearTimeout(failSafe);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-[700ms] ease-out motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}
