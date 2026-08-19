"use client";

import { useState } from "react";
import Image from "next/image";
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

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2px] bg-gradient-to-br from-surface-hover to-primary-50">
        <Image
          src={images[activeIndex]!}
          alt={`${productName}${activeIndex > 0 ? ` — view ${activeIndex + 1}` : ""}`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority={activeIndex === 0}
        />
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
              onClick={() => setActiveIndex(i)}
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
