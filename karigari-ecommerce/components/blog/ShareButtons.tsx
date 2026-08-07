"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">Share:</span>
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        <MessageCircle size={18} aria-hidden="true" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X (Twitter)"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border"
      >
        f
      </a>
      <button
        type="button"
        onClick={copyLink}
        className="flex h-10 items-center rounded-full border border-border px-4 text-sm"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
