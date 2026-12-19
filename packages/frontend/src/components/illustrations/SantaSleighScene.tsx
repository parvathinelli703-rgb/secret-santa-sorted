/**
 * Editorial twilight winter panorama featuring a curved sleigh with Santa
 * silhouette, 5 leaping reindeer in a harness row, crescent moon, stars,
 * and layered dark pine tree silhouettes against a lighter dusk evergreen sky.
 * Decorative only (aria-hidden).
 */
export function SantaSleighScene({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative min-h-[260px] w-full overflow-hidden rounded-3xl border border-gold/40 bg-[#235247] shadow-editorial sm:min-h-[360px] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1120 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        className="block h-[260px] min-h-[260px] w-full select-none sm:h-[360px] sm:min-h-[360px]"
      >
        <defs>
          {/* Lighter evergreen/dusk gradient so cream sleigh & dark pines both contrast sharply */}
          <linearGradient id="sss-sky" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B4339" />
            <stop offset="48%" stopColor="#2B6254" />
            <stop offset="82%" stopColor="#437B6B" />
            <stop offset="100%" stopColor="#5D8C78" />
          </linearGradient>
          <radialGradient id="sss-horizon-glow" cx="560" cy="285" r="460" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C8A24A" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#F6F1E7" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sss-moon-glow" cx="690" cy="76" r="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.36" />
            <stop offset="45%" stopColor="#C8A24A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sss-trail" x1="170" y1="184" x2="392" y2="158" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
            <stop offset="65%" stopColor="#C8A24A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Dusk twilight sky */}
        <rect width="1120" height="360" fill="url(#sss-sky)" />
        <rect width="1120" height="360" fill="url(#sss-horizon-glow)" />
        <circle cx="690" cy="76" r="96" fill="url(#sss-moon-glow)" />

        {/* Subtle crescent moon (framed inside both desktop & mobile safe zones) */}
        <path
          d="M694 48a28 28 0 1 0 17 49 23 23 0 0 1-17-49Z"
          fill="#F6F1E7"
          fillOpacity="0.96"
        />

        {/* Delicate stars */}
        <g fill="#F6F1E7">
          <circle cx="110" cy="60" r="1.8" opacity="0.72" />
          <circle cx="204" cy="40" r="1.5" opacity="0.58" />
          <circle cx="312" cy="58" r="1.7" opacity="0.72" />
          <circle cx="432" cy="42" r="2" opacity="0.78" />
          <circle cx="528" cy="58" r="1.5" opacity="0.62" />
          <circle cx="608" cy="40" r="1.8" opacity="0.74" />
          <circle cx="810" cy="56" r="1.6" opacity="0.68" />
          <circle cx="918" cy="42" r="1.5" opacity="0.6" />
          <circle cx="1014" cy="84" r="1.6" opacity="0.56" />
          <circle cx="154" cy="168" r="1.5" opacity="0.48" />
          <circle cx="956" cy="156" r="1.4" opacity="0.5" />
          <circle cx="876" cy="118" r="1.3" opacity="0.54" />
        </g>
        <g fill="#C8A24A">
          <path d="M254 88l2.2 6L262 96l-5.8 2.2-2.2 6-2.2-6L246 96l5.8-2.2L254 88Z" opacity="0.9" />
          <path d="M566 78l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4Z" opacity="0.9" />
          <path d="M846 112l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8 1.8-5Z" opacity="0.82" />
        </g>

        {/* Gently floating sleigh + Santa + 5 reindeer (centered at x=560) */}
        <g className="sleigh-float">
          {/* Luminous gold stardust trail */}
          <path
            d="M170 194C240 180 314 166 392 158"
            stroke="url(#sss-trail)"
            strokeWidth="2.2"
            strokeDasharray="6 8"
            strokeLinecap="round"
          />

          {/* Sleigh + Santa silhouette */}
          <g transform="translate(342, 120) scale(1.25)">
            {/* Curved gold runner */}
            <path
              d="M2 42h56c10 0 16-5 17-12"
              stroke="#C8A24A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M16 42v-8M48 42v-8"
              stroke="#C8A24A"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Berry gift sack */}
            <circle cx="15" cy="19" r="8.5" fill="#7B273A" />
            <path d="M12 11l3-3 3 3" stroke="#C8A24A" strokeWidth="1.2" strokeLinecap="round" />
            {/* Cream sleigh body */}
            <path
              d="M4 20h11c3 8 9 12 19 12h18c5 0 9-4 11-9 2-5 6-6 9-4-1 7-7 16-16 16H14c-8 0-12-6-10-15Z"
              fill="#F6F1E7"
            />
            {/* Santa silhouette */}
            <path
              d="M27 29c0-8 4.5-12.5 10.2-12.5S46 21 46 29H27Z"
              fill="#F6F1E7"
            />
            <circle cx="37" cy="12" r="4.1" fill="#F6F1E7" />
            <path
              d="M33 10.2l4.4-7.6 4.1 6.4c-2.2 1.2-5.8 1.6-8.5 1.2Z"
              fill="#7B273A"
            />
            <circle cx="37.2" cy="1.9" r="1.45" fill="#C8A24A" />
          </g>

          {/* Gold harness rein curving below chest line */}
          <path
            d="M428 156C450 154 468 155 492 156L722 153"
            stroke="#C8A24A"
            strokeWidth="1.4"
            strokeOpacity="0.82"
            strokeLinecap="round"
          />

          {/* 5 sleek leaping reindeer silhouettes in a row */}
          <g fill="#F6F1E7">
            {[0, 62, 124, 186, 248].map((offset, idx) => (
              <g
                key={offset}
                transform={`translate(${458 + offset}, ${idx % 2 === 0 ? 126 : 121}) scale(1.22)`}
              >
                <path d="M3 22c3.2-4.4 8.4-6.4 14.8-6.4h6.4l4.2-5.4 3.2 1.1-1.6 5.8 2.6 1.5-2.1 2.4-3.4-.7-1.9 3.6 3.2 7.4-2.1.9-4.8-6.6-6.9.2-6.3 5.9-1.9-1.5 5-5.7-6.3 3.4-1.5-1.7L9.2 22H3Z" />
                {/* Gold antlers */}
                <path
                  d="M29.5 10.4l-1.1-5.4m0 0-2.2-2.2m2.2 2.2 2.2-2.2m1.6 7 1.6-4.5"
                  stroke="#C8A24A"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                />
                {/* Subtle berry nose on the lead reindeer */}
                {idx === 4 && <circle cx="34.2" cy="19.1" r="1.55" fill="#7B273A" />}
              </g>
            ))}
          </g>
        </g>

        {/* Soft rolling twilight hills */}
        <path
          d="M0 294Q190 258 390 282T780 272T1120 286V360H0V294Z"
          fill="#224E42"
          fillOpacity="0.92"
        />

        {/* Mid-ground tiered pine silhouettes */}
        <g fill="#13352B" fillOpacity="0.95">
          {[52, 134, 242, 338, 444, 588, 696, 804, 922, 1028].map((x, i) => {
            const h = i % 3 === 0 ? 78 : i % 2 === 0 ? 64 : 52;
            const y = 360 - h;
            return (
              <g key={x} transform={`translate(${x}, ${y})`}>
                <path d={`M0 0 L-12 ${h * 0.34} H-6 L-18 ${h * 0.66} H-10 L-24 ${h} H24 L10 ${h * 0.66} H18 L6 ${h * 0.34} H12 Z`} />
              </g>
            );
          })}
        </g>

        {/* Foreground dark pine forest silhouettes */}
        <path
          d="M0 360V326Q180 308 380 322T780 318T1120 328V360H0Z"
          fill="#0A1E18"
        />
        <g fill="#0A1E18">
          {[22, 92, 178, 286, 392, 508, 642, 748, 862, 976, 1084].map((x, i) => {
            const h = i % 2 === 0 ? 84 : 62;
            const y = 352 - h;
            return (
              <g key={x} transform={`translate(${x}, ${y})`}>
                <path d={`M0 0 L-14 ${h * 0.32} H-7 L-20 ${h * 0.62} H-11 L-27 ${h + 8} H27 L11 ${h * 0.62} H20 L7 ${h * 0.32} H14 Z`} />
              </g>
            );
          })}
        </g>

        {/* Delicate gold ground trim */}
        <line x1="0" y1="359" x2="1120" y2="359" stroke="#C8A24A" strokeOpacity="0.4" strokeWidth="2" />
      </svg>
    </div>
  );
}
