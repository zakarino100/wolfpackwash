"use client";

import { useState } from "react";

/**
 * An <img> that falls back to a branded placeholder until the real file exists.
 * The new service pages ship before their photos are generated, so a missing
 * file must never show as a broken image.
 */
export function SafeImage({
  src,
  alt,
  className,
  label,
  eager = false,
  objectPosition,
}: {
  src: string;
  alt: string;
  className?: string;
  label?: string;
  eager?: boolean;
  objectPosition?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-end bg-[linear-gradient(135deg,rgba(200,25,32,0.18),var(--surface-2))] p-4 ${className ?? ""}`}
      >
        {label ? (
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-faint)]">{label}</span>
        ) : null}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
