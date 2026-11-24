"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/ui/safe-image";

export function ProductGallery({ images, name }: { images: { id: number; url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return <div className="flex aspect-[4/5] items-center justify-center bg-sand text-xs uppercase tracking-widest text-muted">Tanpa gambar</div>;
  }
  return (
    <div className="grid gap-3 sm:grid-cols-[5rem_1fr]">
      <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActive(index)}
            className={cn("relative aspect-[4/5] w-16 shrink-0 overflow-hidden border bg-sand", active === index ? "border-ink" : "border-transparent opacity-70 hover:opacity-100")}
            aria-label={`Lihat gambar ${index + 1}`}
          >
            <SafeImage src={image.url} alt={image.alt ?? `${name} ${index + 1}`} fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative order-1 aspect-[4/5] overflow-hidden bg-sand sm:order-2">
        <SafeImage src={images[active].url} alt={images[active].alt ?? name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
      </div>
    </div>
  );
}
