/**
 * Small editorial Santa hat spot icon using berry, cream, and muted gold.
 * Decorative only (aria-hidden).
 */
export function SantaHat({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 40C16 24 28 14 44 16c4 .5 7 3 8 6-6-1-10 3-12 9 2 4 4 7 4 9H14Z"
        fill="#7B273A"
      />
      <path
        d="M44 16c5 1 9 5 10 10"
        stroke="#C8A24A"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <circle cx="53" cy="28" r="5.5" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1" />
      <rect x="10" y="38" width="38" height="11" rx="5.5" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1" />
      <circle cx="29" cy="43.5" r="1.4" fill="#C8A24A" fillOpacity="0.7" />
    </svg>
  );
}
