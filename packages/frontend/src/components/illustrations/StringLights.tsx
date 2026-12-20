/**
 * Warm scalloped string of Christmas lights (gold & berry bulbs with soft glow).
 * Rendered along the top of the header and landing page.
 * Decorative only (aria-hidden). Respects prefers-reduced-motion via CSS.
 */
const BULB_XS = [
  24, 96, 168, 240, 312, 384, 456, 528, 600, 672, 744, 816, 888, 960, 1032, 1104, 1176, 1248,
  1320, 1392,
];

export function StringLights({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMin slice"
      className={`pointer-events-none block h-7 w-full select-none sm:h-8 ${className}`}
    >
      <defs>
        <radialGradient id="sl-glow-gold" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5D98C" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#C8A24A" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#C8A24A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sl-glow-berry" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DF6C84" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#94354B" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#7B273A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle draping dark garland wire */}
      <path
        d="M0 3 Q36 17 72 6 T144 6 T216 6 T288 6 T360 6 T432 6 T504 6 T576 6 T648 6 T720 6 T792 6 T864 6 T936 6 T1008 6 T1080 6 T1152 6 T1224 6 T1296 6 T1368 6 T1440 3"
        stroke="#0A1E18"
        strokeWidth="1.6"
        strokeOpacity="0.7"
        fill="none"
      />

      {/* Alternating warm gold & berry bulbs */}
      {BULB_XS.map((x, idx) => {
        const isGold = idx % 2 === 0;
        const dropY = idx % 3 === 1 ? 15 : 13;
        const delayClass =
          idx % 3 === 1
            ? 'festive-bulb festive-bulb-delay-1'
            : idx % 3 === 2
              ? 'festive-bulb festive-bulb-delay-2'
              : 'festive-bulb';

        return (
          <g key={x} className={delayClass}>
            {/* Soft radial glow */}
            <circle
              cx={x}
              cy={dropY + 4}
              r="11"
              fill={isGold ? 'url(#sl-glow-gold)' : 'url(#sl-glow-berry)'}
            />
            {/* Tiny socket */}
            <rect x={x - 2} y={dropY - 3} width="4" height="3.2" rx="1" fill="#173B30" />
            {/* Bulb glass */}
            <ellipse
              cx={x}
              cy={dropY + 3.5}
              rx="3.2"
              ry="4.2"
              fill={isGold ? '#EBC970' : '#B4405A'}
            />
            {/* Tiny warm highlight */}
            <ellipse
              cx={x - 0.9}
              cy={dropY + 2}
              rx="0.9"
              ry="1.5"
              fill="#FFF8E8"
              opacity="0.82"
            />
          </g>
        );
      })}
    </svg>
  );
}
