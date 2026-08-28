"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, type PanInfo } from "framer-motion";
import ProductImagePlaceholder from "./ProductImagePlaceholder";

export default function ProductGallery({
  images,
  productName
}: {
  images: string[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-[2px] bg-gradient-to-br from-surface-hover to-primary-50">
        <ProductImagePlaceholder />
      </div>
    );
  }

  function goTo(index: number) {
    setActiveIndex(Math.max(0, Math.min(images.length - 1, index)));
  }

  function onDragEnd(_event: unknown, info: PanInfo) {
    const SWIPE_THRESHOLD = 50;
    if (info.offset.x < -SWIPE_THRESHOLD) goTo(activeIndex + 1);
    else if (info.offset.x > SWIPE_THRESHOLD) goTo(activeIndex - 1);
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2px] bg-gradient-to-br from-surface-hover to-primary-50">
        <motion.div
          key={activeIndex}
          drag={images.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={onDragEnd}
          className="relative h-full w-full touch-pan-y"
        >
          <Image
            src={images[activeIndex]!}
            alt={`${productName}${activeIndex > 0 ? ` — view ${activeIndex + 1}` : ""}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="pointer-events-none object-cover"
            priority={activeIndex === 0}
            draggable={false}
          />
        </motion.div>

        {images.length > 1 && (
          <span className="num pointer-events-none absolute bottom-3 right-3 bg-bg/85 px-2 py-1 text-xs text-primary-dark backdrop-blur">
            {activeIndex + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label={`${productName} photos`}>
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`View photo ${i + 1} of ${images.length}`}
              onClick={() => goTo(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border transition ${
                i === activeIndex ? "border-primary" : "border-border opacity-70 hover:opacity-100 hover:border-secondary"
              }`}
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
