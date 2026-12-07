"use client";

import { useState } from "react";
import { ProductImage } from "./product-image";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-2.5">
      <ProductImage src={images[active]} alt={alt} eager className="aspect-square w-full rounded-xl md:rounded-2xl" />
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Photo ${i + 1}`}
              aria-pressed={i === active}
              className={`size-14 flex-none overflow-hidden rounded-lg border-2 ${i === active ? "border-brand" : "border-transparent"}`}
            >
              <ProductImage src={src} alt="" className="size-full" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
