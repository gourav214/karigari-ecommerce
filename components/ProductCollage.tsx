"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Product } from "@/types";

export default function ProductCollage({ products }: { products: Product[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      container.style.setProperty("--rotateX", `${y * 8}deg`);
      container.style.setProperty("--rotateY", `${x * 8}deg`);
    };
    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const items = products.slice(0, 6);
  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative grid grid-cols-3 gap-2 rounded-2xl p-2 transition-transform duration-300 ease-out"
      style={{ transform: "perspective(800px) rotateX(var(--rotateX, 0deg)) rotateY(var(--rotateY, 0deg))" }}
    >
      {items.map((product, i) => (
        <div
          key={product.id}
          className={`relative aspect-square overflow-hidden rounded-lg shadow-md transition-transform duration-300 hover:scale-105 ${
            i % 2 === 0 ? "col-span-1" : "col-span-2"
          }`}
          style={{ transform: `translateZ(${i % 2 === 0 ? 10 : 0}px)` }}
        >
          {product.images[0] && (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 33vw, 20vw"
              className="object-cover"
            />
          )}
        </div>
      ))}
    </div>
  );
}