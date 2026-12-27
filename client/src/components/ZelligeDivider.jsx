import { useId } from 'react';

/**
 * Thin repeating zellige-inspired geometric star strip used as a section divider.
 * tone: "majorelle" | "sand" | "light"
 */
export default function ZelligeDivider({ className = '', tone = 'majorelle', flip = false }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const toneClass =
    tone === 'sand' ? 'text-sand-500' : tone === 'light' ? 'text-white/70' : 'text-majorelle-500/70';

  return (
    <div className={`pointer-events-none relative h-9 w-full overflow-hidden ${toneClass} ${className}`} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" width="100%" height="100%">
        <defs>
          <pattern
            id={id}
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
            patternTransform={flip ? 'rotate(45)' : undefined}
          >
            <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round">
              <rect x="19" y="19" width="18" height="18" />
              <rect x="19" y="19" width="18" height="18" transform="rotate(45 28 28)" />
              <rect x="23.5" y="23.5" width="9" height="9" />
              <circle cx="28" cy="28" r="1.6" fill="currentColor" stroke="none" />
              <path d="M0 0 L8 8 L0 16 M56 0 L48 8 L56 16 M0 56 L8 48 L0 40 M56 56 L48 48 L56 40" />
              <path d="M0 28 H8 M56 28 H48 M28 0 V8 M28 56 V48" />
            </g>
          </pattern>
          <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.18" stopColor="white" stopOpacity="1" />
            <stop offset="0.82" stopColor="white" stopOpacity="1" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={`${id}-mask`}>
            <rect width="100%" height="100%" fill={`url(#${id}-fade)`} />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id}-mask)`} />
      </svg>
    </div>
  );
}
