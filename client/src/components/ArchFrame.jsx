import { useId } from 'react';

// Horseshoe (keyhole) arch: narrower at the base, bulging out before the crown.
const HORSESHOE_ARCH =
  'M0.10 1 L0.10 0.52 C0.10 0.46 0.02 0.44 0.02 0.34 C0.02 0.13 0.22 0 0.50 0 C0.78 0 0.98 0.13 0.98 0.34 C0.98 0.44 0.90 0.46 0.90 0.52 L0.90 1 Z';

/**
 * Clips any content into a Moroccan horseshoe-arch window with a gradient frame.
 */
export default function ArchFrame({
  children,
  className = '',
  frameClassName = '',
  borderClass = 'bg-gradient-to-b from-sand-400 via-majorelle-400 to-majorelle-700',
  paddingClass = 'p-[5px]',
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clipId = `arch-${rawId}`;

  return (
    <div className={`relative ${className}`}>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={HORSESHOE_ARCH} />
          </clipPath>
        </defs>
      </svg>

      <div
        className={`h-full w-full ${borderClass} ${paddingClass}`}
        style={{ clipPath: `url(#${clipId})`, WebkitClipPath: `url(#${clipId})` }}
      >
        <div
          className={`h-full w-full overflow-hidden bg-white ${frameClassName}`}
          style={{ clipPath: `url(#${clipId})`, WebkitClipPath: `url(#${clipId})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Small arch silhouette mark used in the logo and decorative accents.
 */
export function ArchMark({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M16 54V31c0-5 3-8 4-12C22 11 28 6 32 6s10 5 12 13c1 4 4 7 4 12v23H38V32c0-5-2-8-6-8s-6 3-6 8v22z"
        fill="currentColor"
      />
      <circle cx="32" cy="31" r="3.5" fill="#C9A66B" />
    </svg>
  );
}
