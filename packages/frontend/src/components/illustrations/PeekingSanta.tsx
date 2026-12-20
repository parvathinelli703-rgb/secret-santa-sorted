/**
 * Small grandfatherly Santa "thatha" peeking cheerfully from the corner
 * of the sealed reveal card.
 * Decorative only (aria-hidden).
 */
export function PeekingSanta({ className = 'h-16 w-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Drooping Santa hat (#B3263E coat/hat only) */}
      <path
        d="M20 35 C22 14 38 6 54 11 C65 14 72 22 76 34 C69 28 62 24 57 26 L56 36 Z"
        fill="#B3263E"
      />
      <circle cx="77" cy="35" r="6" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
      <rect
        x="17"
        y="31"
        width="44"
        height="10"
        rx="5"
        fill="#F6F1E7"
        stroke="#E2D8C4"
        strokeWidth="1"
      />

      {/* Warm face peeking over card edge */}
      <circle cx="39" cy="49" r="16.5" fill="#EFC6A8" />
      {/* Rosy cheeks */}
      <ellipse cx="29.5" cy="52" rx="3.4" ry="2.2" fill="#DC7C7E" fillOpacity="0.48" />
      <ellipse cx="48.5" cy="52" rx="3.4" ry="2.2" fill="#DC7C7E" fillOpacity="0.48" />

      {/* Round gold-rimmed spectacles */}
      <circle cx="33" cy="46.5" r="4.5" fill="#F6F1E7" fillOpacity="0.2" stroke="#C8A24A" strokeWidth="1.2" />
      <circle cx="45" cy="46.5" r="4.5" fill="#F6F1E7" fillOpacity="0.2" stroke="#C8A24A" strokeWidth="1.2" />
      <line x1="37.5" y1="46.5" x2="40.5" y2="46.5" stroke="#C8A24A" strokeWidth="1.2" />

      {/* Smiling eyes */}
      <path d="M30.5 46.6 Q33 44.3 35.5 46.6" stroke="#2D1D14" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M42.5 46.6 Q45 44.3 47.5 46.6" stroke="#2D1D14" strokeWidth="1.5" strokeLinecap="round" fill="none" />

      {/* Nose */}
      <ellipse cx="39" cy="50.5" rx="3.2" ry="2.6" fill="#DC9884" />

      {/* Fluffy beard & curled moustache */}
      <path
        d="M21 53 C22 65 30 72 39 72 C48 72 56 65 57 53 C51 58 45 59 39 59 C33 59 27 58 21 53 Z"
        fill="#F6F1E7"
        stroke="#E2D8C4"
        strokeWidth="1"
      />
      <path
        d="M39 54 C35 51.5 29 52 26.5 56 C31 58 36 58 39 55.5 C42 58 47 58 51.5 56 C49 52 43 51.5 39 54 Z"
        fill="#FCF9F2"
        stroke="#DFD5BF"
        strokeWidth="0.8"
      />

      {/* Tiny mittens gripping the edge */}
      <ellipse cx="14" cy="67" rx="5.5" ry="4.5" fill="#4A2E20" />
      <ellipse cx="64" cy="67" rx="5.5" ry="4.5" fill="#4A2E20" />
    </svg>
  );
}
