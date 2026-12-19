/**
 * Small minimalist winter snowman spot icon (editorial flat style).
 * Decorative only (aria-hidden).
 */
export function Snowman({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle ground ring */}
      <ellipse cx="32" cy="56" rx="18" ry="3" fill="#0F2A22" fillOpacity="0.14" />
      {/* Body & head */}
      <circle cx="32" cy="42" r="13.5" fill="#F6F1E7" stroke="#0F2A22" strokeWidth="1.2" />
      <circle cx="32" cy="23.5" r="8.5" fill="#F6F1E7" stroke="#0F2A22" strokeWidth="1.2" />
      {/* Berry scarf */}
      <path d="M23.5 30.5h17v4.2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-4.2Z" fill="#7B273A" />
      <rect x="35" y="33" width="4.4" height="11" rx="2" fill="#7B273A" />
      {/* Gold buttons */}
      <circle cx="32" cy="42" r="1.6" fill="#C8A24A" />
      <circle cx="32" cy="47.5" r="1.6" fill="#C8A24A" />
      {/* Minimalist hat */}
      <rect x="21" y="15" width="22" height="3" rx="1.5" fill="#0F2A22" />
      <rect x="25" y="6.5" width="14" height="9" rx="2" fill="#0F2A22" />
      <rect x="25" y="12.5" width="14" height="2.2" fill="#C8A24A" />
      {/* Subtle nose & eyes */}
      <circle cx="29.4" cy="22" r="1" fill="#0F2A22" />
      <circle cx="34.6" cy="22" r="1" fill="#0F2A22" />
      <path d="M32 24.4l5 1.2-5 1.2V24.4Z" fill="#C8A24A" />
    </svg>
  );
}
