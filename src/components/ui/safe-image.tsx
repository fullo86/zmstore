"use client";

import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * next/image wrapper that swaps in a neutral placeholder when the file is
 * missing or returns 404, so a broken upload never breaks the page.
 */
export function SafeImage({ className, alt, fill, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-sand text-muted",
          fill ? "absolute inset-0" : "relative h-full w-full",
        )}
      >
        <ImageOff className="size-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      {...props}
      fill={fill}
      alt={alt}
      className={className}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
