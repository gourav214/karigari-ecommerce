"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/constants/site";

/**
 * The floating WhatsApp launcher — an original illustrated avatar rather
 * than a generic chat-bubble icon, so it reads as "ask a person" rather
 * than "open an app". It's hand-drawn SVG (no photo, no real person),
 * with a small idle animation and an occasional speech-bubble prompt.
 */
export default function WhatsAppButton() {
  const reducedMotion = useReducedMotion();
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (reducedMotion || dismissed) return;
    const showTimer = setTimeout(() => setBubbleOpen(true), 2800);
    return () => clearTimeout(showTimer);
  }, [reducedMotion, dismissed]);

  useEffect(() => {
    if (!bubbleOpen) return;
    const hideTimer = setTimeout(() => setBubbleOpen(false), 7000);
    return () => clearTimeout(hideTimer);
  }, [bubbleOpen]);

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hi, I'd like to know more"
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-[300] flex flex-col items-end gap-2">
      <AnimatePresence>
        {bubbleOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative max-w-[200px] border border-border bg-bg px-3.5 py-2.5 text-xs leading-snug text-ink shadow-lg dark:bg-bg-dark"
          >
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => {
                setBubbleOpen(false);
                setDismissed(true);
              }}
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary-dark text-white"
            >
              <X size={11} aria-hidden="true" />
            </button>
            Got a question about sizing or a custom order? Just ask 👋
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        onClick={() => setBubbleOpen(false)}
        onMouseEnter={() => setBubbleOpen(true)}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-secondary bg-surface shadow-lg dark:bg-surface-dark"
      >
        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
          <Avatar />
        </span>
        <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-bg bg-[#25D366] dark:border-bg-dark">
          <svg viewBox="0 0 24 24" width="11" height="11" fill="white" aria-hidden="true">
            <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7C17.18 3.03 14.68 2 12.04 2Z" />
          </svg>
        </span>
      </motion.a>
    </div>
  );
}

/** Small illustrated avatar — longer oval face, long flowing curly hair.
 * Entirely original vector art, not a photo of any real person. */
function Avatar() {
  return (
    <svg viewBox="0 0 64 72" width="58" height="58" aria-hidden="true">
      {/* long curls framing and falling past the shoulders */}
      <g fill="#3D2B1F">
        <circle cx="13" cy="30" r="7" />
        <circle cx="11" cy="41" r="6.5" />
        <circle cx="12" cy="52" r="6" />
        <circle cx="15" cy="62" r="5.2" />
        <circle cx="51" cy="30" r="7" />
        <circle cx="53" cy="41" r="6.5" />
        <circle cx="52" cy="52" r="6" />
        <circle cx="49" cy="62" r="5.2" />
      </g>
      {/* crown of curls across the top */}
      <g fill="#3D2B1F">
        <circle cx="18" cy="16" r="8.5" />
        <circle cx="27" cy="10" r="9" />
        <circle cx="37" cy="10" r="9" />
        <circle cx="46" cy="16" r="8.5" />
      </g>
      {/* long oval face */}
      <ellipse cx="32" cy="33" rx="12.5" ry="16.5" fill="#C98A5E" />
      {/* hairline over the forehead */}
      <path d="M19.5 24 Q32 12 44.5 24 Q44 15 32 13 Q20 15 19.5 24 Z" fill="#3D2B1F" />
      {/* bindi — small brand-gold accent */}
      <circle cx="32" cy="26" r="1.6" fill="#C9A227" />
      {/* eyes (blink loop via CSS) */}
      <g className="avatar-eyes" fill="#241811">
        <ellipse cx="26.5" cy="34" rx="1.7" ry="2.1" />
        <ellipse cx="37.5" cy="34" rx="1.7" ry="2.1" />
      </g>
      {/* smile */}
      <path d="M25.5 42 Q32 47 38.5 42" stroke="#241811" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {/* small waving hand */}
      <g className="avatar-wave" style={{ transformOrigin: "50px 50px" }}>
        <circle cx="50" cy="50" r="5" fill="#C98A5E" />
      </g>
    </svg>
  );
}
