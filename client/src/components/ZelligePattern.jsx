import { useId } from 'react';

/**
 * Full-bleed low-opacity zellige star tile pattern for hero backgrounds.
 * Colour is driven by the text-* utility passed in className.
 */
export default function ZelligePattern({ className = '' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="92" height="92" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
            <rect x="28" y="28" width="36" height="36" />
            <rect x="28" y="28" width="36" height="36" transform="rotate(45 46 46)" />
            <rect x="36" y="36" width="20" height="20" />
            <circle cx="46" cy="46" r="2.6" />
            <path d="M0 0 L11 11 L0 22 M92 0 L81 11 L92 22 M0 92 L11 81 L0 70 M92 92 L81 81 L92 70" />
            <path d="M0 46 H11 M92 46 H81 M46 0 V11 M46 92 V81" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
