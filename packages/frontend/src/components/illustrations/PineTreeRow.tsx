/**
 * Layered pine tree ridge and soft snowy ground border for the footer on all pages.
 * Decorative only (aria-hidden).
 */
export function PineTreeRow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      className={`block h-12 w-full select-none sm:h-16 ${className}`}
    >
      {/* Distant evergreen pine silhouette layer */}
      <path
        d="M0 72V48L24 26L48 48L72 22L98 48L126 32L152 50L184 18L214 48L248 30L278 50L312 20L342 48L376 32L408 48L442 16L474 48L512 28L542 48L578 22L610 48L648 30L680 48L718 18L752 48L790 28L824 50L860 20L896 48L934 30L968 48L1004 18L1042 48L1078 28L1114 48L1150 22L1182 46L1200 34V72H0Z"
        fill="#173B30"
        fillOpacity="0.72"
      />
      {/* Crisp foreground evergreen pine peaks */}
      <path
        d="M0 72V56L18 38L36 56L56 32L78 56L104 42L128 56L154 28L180 56L210 40L236 58L268 30L296 56L330 42L356 58L390 26L422 56L458 40L488 56L524 30L556 56L594 42L626 58L662 26L694 56L730 40L762 56L798 28L832 56L870 42L902 56L938 26L972 56L1010 40L1044 56L1080 30L1116 56L1154 40L1180 56L1200 46V72H0Z"
        fill="#0D261F"
      />
      {/* Subtle frosted snow caps on tallest peaks */}
      <g stroke="#F6F1E7" strokeOpacity="0.32" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M148 34 L154 28 L160 34" />
        <path d="M262 36 L268 30 L274 36" />
        <path d="M384 32 L390 26 L396 32" />
        <path d="M518 36 L524 30 L530 36" />
        <path d="M656 32 L662 26 L668 32" />
        <path d="M792 34 L798 28 L804 34" />
        <path d="M932 32 L938 26 L944 32" />
        <path d="M1074 36 L1080 30 L1086 36" />
      </g>
      {/* Rolling snowy ground drift */}
      <path
        d="M0 72 V58 Q180 48 360 58 T720 56 T1080 59 T1200 56 V72 H0 Z"
        fill="#F6F1E7"
        fillOpacity="0.16"
      />
      <path
        d="M0 58 Q180 48 360 58 T720 56 T1080 59 T1200 56"
        stroke="#F6F1E7"
        strokeOpacity="0.38"
        strokeWidth="1.6"
        fill="none"
      />
      {/* Solid footer ground seam */}
      <path
        d="M0 72 V64 Q220 58 460 65 T940 62 T1200 65 V72 H0 Z"
        fill="#0A1E18"
      />
      {/* Fine gold horizon hairline */}
      <line x1="0" y1="71.5" x2="1200" y2="71.5" stroke="#C8A24A" strokeOpacity="0.32" />
    </svg>
  );
}
