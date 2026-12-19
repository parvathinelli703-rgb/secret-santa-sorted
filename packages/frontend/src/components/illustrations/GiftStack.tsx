/**
 * Three stacked editorial gift boxes with flat ribbon details.
 * Decorative only (aria-hidden).
 */
export function GiftStack({ className = 'w-44 h-44' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Ground shadow ellipse */}
      <ellipse cx="90" cy="158" rx="64" ry="6" fill="#0A1E18" fillOpacity="0.18" />

      {/* Bottom large evergreen gift box */}
      <rect x="24" y="106" width="132" height="50" rx="6" fill="#0F2A22" />
      <rect x="20" y="98" width="140" height="14" rx="4" fill="#173B30" />
      <rect x="82" y="98" width="16" height="58" fill="#C8A24A" />
      <rect x="24" y="127" width="132" height="7" fill="#C8A24A" fillOpacity="0.9" />

      {/* Middle cream gift box (slightly offset) */}
      <rect x="44" y="60" width="96" height="38" rx="5" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.2" />
      <rect x="40" y="53" width="104" height="11" rx="3.5" fill="#EFE8DA" stroke="#C8A24A" strokeWidth="1" />
      <rect x="85" y="53" width="13" height="45" fill="#7B273A" />

      {/* Top berry gift box */}
      <rect x="64" y="26" width="60" height="27" rx="4" fill="#7B273A" />
      <rect x="61" y="21" width="66" height="9" rx="3" fill="#94354B" />
      <rect x="89" y="21" width="10" height="32" fill="#C8A24A" />

      {/* Minimalist symmetric bow on top */}
      <path
        d="M94 21C88 12 78 10 78 16c0 4 6 5 16 5ZM94 21c6-9 16-11 16-5 0 4-6 5-16 5Z"
        fill="#C8A24A"
      />
      <circle cx="94" cy="20" r="3" fill="#F6F1E7" />
    </svg>
  );
}
