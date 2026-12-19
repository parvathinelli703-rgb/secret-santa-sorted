/**
 * Reusable geometric pine tree ridge border for the footer on all pages.
 * Decorative only (aria-hidden).
 */
export function PineTreeRow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      className={`block h-9 w-full select-none sm:h-12 ${className}`}
    >
      {/* Back soft pine layer */}
      <path
        d="M0 54V42L24 22L48 42L72 18L98 42L126 28L152 44L184 14L214 42L248 26L278 44L312 16L342 42L376 28L408 42L442 12L474 42L512 24L542 42L578 18L610 42L648 26L680 42L718 14L752 42L790 24L824 44L860 16L896 42L934 26L968 42L1004 14L1042 42L1078 24L1114 42L1150 18L1182 40L1200 30V54H0Z"
        fill="#173B30"
        fillOpacity="0.65"
      />
      {/* Crisp foreground evergreen pine peaks */}
      <path
        d="M0 54V46L18 32L36 46L56 26L78 46L104 34L128 46L154 22L180 46L210 34L236 48L268 24L296 46L330 34L356 48L390 20L422 46L458 32L488 46L524 24L556 46L594 34L626 48L662 20L694 46L730 32L762 46L798 22L832 46L870 34L902 46L938 20L972 46L1010 32L1044 46L1080 24L1116 46L1154 32L1180 46L1200 38V54H0Z"
        fill="#0A1E18"
      />
      {/* Fine gold horizon hairline */}
      <line x1="0" y1="53.5" x2="1200" y2="53.5" stroke="#C8A24A" strokeOpacity="0.3" />
    </svg>
  );
}
