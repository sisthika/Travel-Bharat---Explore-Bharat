import { useState } from 'react';

interface SafeImageProps {
  src: string | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

/**
 * Resilient image wrapper honoring the Zero-Broken-Image Policy:
 * uses referrerPolicy="no-referrer" and gracefully displays an editorial
 * fallback frame if an external Stitch URL fails to load.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-surface-container-high via-surface-container to-surface-dim text-on-surface-variant p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="text-primary/70 shrink-0"
        >
          <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M14 4L16.5 11.5L24 14L16.5 16.5L14 24L11.5 16.5L4 14L11.5 11.5L14 4Z"
            stroke="#D4AF37"
            strokeWidth="1.2"
            fill="none"
          />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
        </svg>
        <span className="font-headline text-base text-on-surface/80 max-w-[20ch] leading-snug">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
    />
  );
}
