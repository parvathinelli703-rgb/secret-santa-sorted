/**
 * Original editorial Santa "thatha" sleigh & 5-reindeer hero illustration.
 * Transparent background so it glides seamlessly across the twilight sky.
 * Optimized to stay well under 30 kB uncompressed in the rendered DOM.
 *
 * Decorative only (aria-hidden). Respects prefers-reduced-motion via CSS.
 */

interface ReindeerSpec {
  id: string;
  x: number;
  y: number;
  s: number;
  tilt: number;
  delay: string;
  lead?: boolean;
  far?: boolean;
  fn: string;
  ff: string;
  bn: string;
  bf: string;
  hfn: string;
  hff: string;
  hbn: string;
  hbf: string;
}

const DEER: ReindeerSpec[] = [
  // Back-far (high extended leap)
  {
    id: 'r1',
    x: 492,
    y: 146,
    s: 0.96,
    tilt: -6,
    delay: '0s',
    far: true,
    fn: 'M64 52C70 58 79 63 89 62C93 62 96 64 98 67',
    ff: 'M60 52C64 61 71 68 79 73C83 75 85 78 86 81',
    bn: 'M29 50C22 56 14 61 5 62C1 63 -2 65 -4 68',
    bf: 'M33 50C28 59 22 67 16 74C14 77 13 80 12 82',
    hfn: 'M97 66L100 69',
    hff: 'M85 80L88 83',
    hbn: 'M-3 67L-6 70',
    hbf: 'M12 81L10 84',
  },
  // Mid-far (reaching stride)
  {
    id: 'r3',
    x: 668,
    y: 138,
    s: 0.99,
    tilt: -2,
    delay: '-0.48s',
    far: true,
    fn: 'M64 52C72 56 82 59 92 56C96 55 100 57 102 60',
    ff: 'M60 52C63 62 66 71 62 80C61 82 61 85 63 87',
    bn: 'M29 50C22 56 13 59 4 58C0 58 -3 60 -5 63',
    bf: 'M33 50C29 60 27 70 30 79C31 82 31 85 29 87',
    hfn: 'M101 59L104 62',
    hff: 'M63 86L65 89',
    hbn: 'M-4 62L-7 65',
    hbf: 'M29 86L27 89',
  },
  // Back-near (gathered tuck, clearly below far row so antlers stay clear)
  {
    id: 'r2',
    x: 562,
    y: 234,
    s: 1.08,
    tilt: 4,
    delay: '-0.28s',
    fn: 'M64 52C68 61 72 68 69 76C67 80 68 83 71 86',
    ff: 'M60 52C68 58 77 63 86 62C90 62 94 64 96 68',
    bn: 'M29 50C24 58 21 67 24 76C25 79 25 82 22 85',
    bf: 'M33 50C25 57 17 62 8 64C4 65 1 68 -1 71',
    hfn: 'M70 85L73 88',
    hff: 'M95 67L98 70',
    hbn: 'M22 84L20 87',
    hbf: 'M-1 70L-3 73',
  },
  // Mid-near (powerful push-off)
  {
    id: 'r4',
    x: 738,
    y: 226,
    s: 1.11,
    tilt: 1,
    delay: '-0.14s',
    fn: 'M64 52C71 58 81 62 91 60C95 59 99 61 101 65',
    ff: 'M60 52C66 60 72 68 75 76C76 79 79 82 82 83',
    bn: 'M29 50C21 56 12 61 3 63C-1 64 -4 67 -6 70',
    bf: 'M33 50C26 59 19 67 13 75C11 78 10 81 12 84',
    hfn: 'M100 64L103 67',
    hff: 'M81 82L84 85',
    hbn: 'M-5 69L-8 72',
    hbf: 'M12 83L14 86',
  },
  // Lead reindeer (heroic leap, glowing red nose, gold bell, breath puff)
  {
    id: 'r5',
    x: 902,
    y: 174,
    s: 1.18,
    tilt: -5,
    delay: '-0.38s',
    lead: true,
    fn: 'M64 52C72 55 83 56 93 51C97 49 101 50 104 53',
    ff: 'M60 52C66 61 74 68 83 71C87 72 90 74 92 78',
    bn: 'M29 50C21 55 12 58 2 57C-2 57 -5 59 -7 62',
    bf: 'M33 50C25 58 17 66 10 73C7 76 6 79 7 82',
    hfn: 'M103 52L106 55',
    hff: 'M91 77L94 80',
    hbn: 'M-6 61L-9 64',
    hbf: 'M7 81L8 84',
  },
];

function Reindeer({ d }: { d: ReindeerSpec }) {
  const fill = d.far ? 'url(#ss-df)' : 'url(#ss-db)';
  const lf = d.far ? '#43281B' : '#4E3020';
  const ln = d.far ? '#503223' : '#5B3A28';

  return (
    <g transform={`translate(${d.x} ${d.y}) scale(${d.s})`}>
      <g className="reindeer-bob" style={{ animationDelay: d.delay }}>
        {/* Far legs */}
        <g className="reindeer-leg-front-far d-stk" stroke={lf} strokeWidth="5.2" style={{ animationDelay: d.delay }}>
          <path d={d.ff} />
          <path d={d.hff} stroke="#361F14" strokeWidth="5.6" />
        </g>
        <g className="reindeer-leg-back-far d-stk" stroke={lf} strokeWidth="5.8" style={{ animationDelay: d.delay }}>
          <path d={d.bf} />
          <path d={d.hbf} stroke="#361F14" strokeWidth="6" />
        </g>

        {/* Tail */}
        <path d="M22 47C16 45 12 41 11 36C16 37 21 40 25 45Z" fill="#8A5A3C" />
        <path d="M22 48C17 47 13 43 12 39C16 41 20 43 24 47Z" fill="#EFE3CF" />

        {/* Torso & graceful neck */}
        <path
          d="M22 48C22 40 31 37 44 39C53 40 59 41 64 36C69 31 73 24 77 19L85 23C81 31 79 40 76 49C74 56 66 61 56 60C46 59 40 55 33 55C26 55 22 52 22 48Z"
          fill={fill}
        />
        {!d.far && (
          <path d="M27 42C36 39 49 41 61 40C67 39 73 30 78 21" stroke="#A57150" strokeWidth="2" strokeOpacity=".65" className="d-stk" />
        )}

        {/* Cream chest & belly */}
        <path
          d="M78 26C77 35 76 44 73 51C69 57 62 60 53 59C46 58 40 55 34 54C41 53 49 54 57 53C65 51 70 46 73 38C75 33 76 29 78 26Z"
          fill="#EFE3CF"
          fillOpacity={d.far ? 0.85 : 0.96}
        />

        {/* Near legs */}
        <g className="reindeer-leg-front-near d-stk" stroke={ln} strokeWidth="5.8" style={{ animationDelay: d.delay }}>
          <path d={d.fn} />
          <path d={d.hfn} stroke="#361F14" strokeWidth="6.2" />
        </g>
        <g className="reindeer-leg-back-near d-stk" stroke={ln} strokeWidth="6.8" style={{ animationDelay: d.delay }}>
          <path d={d.bn} />
          <path d={d.hbn} stroke="#361F14" strokeWidth="6.5" />
        </g>
        <ellipse cx="30" cy="48" rx="9" ry="7.5" fill={fill} transform="rotate(-14 30 48)" />

        {/* Harness girth & collar */}
        <path d="M52 40C51 47 51 53 53 59" stroke="#7B273A" strokeWidth="3" className="d-stk" />
        <path d="M62 38C66 42 71 45 76 44" stroke="#7B273A" strokeWidth="4.2" className="d-stk" />
        <path d="M63 38C67 41.5 71 44 75.5 43.2" stroke="#C8A24A" strokeWidth="1.2" className="d-stk" />
        <circle cx={d.lead ? 74 : 72} cy={d.lead ? 46.5 : 45.8} r={d.lead ? 3.2 : 2.1} fill="#C8A24A" stroke="#5B3A28" strokeWidth=".6" />
        <circle cx={d.lead ? 73.2 : 71.5} cy={d.lead ? 45.6 : 45.2} r={d.lead ? 0.9 : 0.6} fill="#F6F1E7" />

        {/* Head, ears & branching gold-tinted antlers */}
        <g transform={`translate(81 20) rotate(${d.tilt})`}>
          <path
            d="M0 -4C-3 -13 -8 -20 -13 -24M-4 -14C-1 -17 1 -20 1 -24M-8 -19C-12 -19 -15 -17 -17 -14"
            stroke="#AE8C44"
            strokeWidth="1.6"
            opacity=".78"
            className="d-stk"
          />
          <path
            d="M3 -3C2 -13 5 -22 1 -30M3 -12C9 -13 13 -17 15 -22M3 -18C-2 -20 -5 -24 -6 -28M2 -24C7 -25 10 -28 11 -32"
            stroke="#C8A24A"
            strokeWidth="2.1"
            className="d-stk"
          />
          <path d="M-1 -2C-5 -6 -8 -12 -6 -16C-2 -14 2 -9 2 -3Z" fill={fill} />
          <path d="M-1 -4C-3.5 -7 -5.5 -10.5 -4.5 -13C-2 -11.5 0 -8 0.5 -4Z" fill="#EFE3CF" opacity=".75" />
          <path d="M-5 2C-4 -3 2 -6 8 -4C13 -2 18 1 22 4C24 6 23 10 19 11C13 12 8 11 2 12C-3 12 -6 7 -5 2Z" fill={fill} />
          <path d="M13 0.5C13.5 4 13.2 7.5 12.2 10.5M2 6C6 6.5 10 6.2 13.5 5.5" stroke="#7B273A" strokeWidth="1.2" className="d-stk" />
          <ellipse cx="8.8" cy="2.6" rx="1.6" ry="1.8" fill="#23150D" />
          <circle cx="9.3" cy="2" r=".6" fill="#F6F1E7" />

          {d.lead ? (
            <>
              <g className="breath-puff" fill="#F6F1E7">
                <ellipse cx="30" cy="10" rx="5.2" ry="2.6" opacity=".34" />
                <ellipse cx="38" cy="12" rx="4" ry="2" opacity=".2" />
              </g>
              <circle cx="22.5" cy="6.5" r="11" fill="url(#ss-rg)" className="rudolph-glow" />
              <circle cx="22.2" cy="6.2" r="3.4" fill="#D92D3E" />
              <circle cx="21.4" cy="5.2" r="1.1" fill="#FFD3D3" opacity=".88" />
            </>
          ) : (
            <ellipse cx="21.8" cy="6.2" rx="2.3" ry="1.9" fill="#2B1A12" />
          )}
        </g>
      </g>
    </g>
  );
}

export function SantaSleighScene({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-[1080/390] w-full select-none ${className}`} aria-hidden="true">
      <div className="sleigh-fly-in h-full w-full">
        <div className="sleigh-bob h-full w-full">
          <svg
            viewBox="0 30 1080 390"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="ss-tm" x1="10" y1="292" x2="210" y2="250" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
                <stop offset="55%" stopColor="#C8A24A" stopOpacity=".52" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity=".9" />
              </linearGradient>
              <linearGradient id="ss-sh" x1="170" y1="210" x2="470" y2="335" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8E2E44" />
                <stop offset="58%" stopColor="#7B273A" />
                <stop offset="100%" stopColor="#581A28" />
              </linearGradient>
              <linearGradient id="ss-db" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9A6848" />
                <stop offset="60%" stopColor="#8A5A3C" />
                <stop offset="100%" stopColor="#6D442B" />
              </linearGradient>
              <linearGradient id="ss-df" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#835538" />
                <stop offset="100%" stopColor="#633D26" />
              </linearGradient>
              <radialGradient id="ss-hl" cx="325" cy="228" r="205" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity=".22" />
                <stop offset="52%" stopColor="#F6F1E7" stopOpacity=".06" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="ss-rg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF6B6B" stopOpacity=".92" />
                <stop offset="45%" stopColor="#E63946" stopOpacity=".42" />
                <stop offset="100%" stopColor="#E63946" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="325" cy="228" r="205" fill="url(#ss-hl)" />

            {/* Trailing gold sparkle ribbons */}
            <g>
              <path d="M16 300C74 288 130 274 202 266" stroke="url(#ss-tm)" strokeWidth="2.4" strokeDasharray="7 9" className="d-stk" />
              <path d="M8 336C68 324 128 310 190 300" stroke="#C8A24A" strokeOpacity=".34" strokeWidth="1.5" strokeDasharray="3 8" className="d-stk" />
              <path d="M98 258l2.2 5.8 5.8 2.2-5.8 2.2-2.2 5.8-2.2-5.8-5.8-2.2 5.8-2.2Z" fill="#C8A24A" opacity=".92" />
              <path d="M148 298l1.8 4.8 4.8 1.8-4.8 1.8-1.8 4.8-1.8-4.8-4.8-1.8 4.8-1.8Z" fill="#F6F1E7" opacity=".85" />
              <circle cx="122" cy="284" r="2.2" fill="#F6F1E7" opacity=".72" />
              <circle cx="78" cy="280" r="1.6" fill="#C8A24A" opacity=".78" />
              <circle cx="164" cy="252" r="1.8" fill="#C8A24A" opacity=".68" />
            </g>

            {/* Falling sparkles */}
            <g fill="#C8A24A">
              <path className="sparkle-drop" d="M210 340l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6Z" />
              <path className="sparkle-drop sparkle-drop-delay-1" fill="#F6F1E7" d="M264 348l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4Z" />
              <circle className="sparkle-drop sparkle-drop-delay-2" cx="236" cy="356" r="2" />
            </g>

            {/* Gift sack + 7 wrapped gift boxes */}
            <g>
              <g transform="translate(168 176) rotate(-12)">
                <ellipse cx="30" cy="44" rx="31" ry="33" fill="#7B273A" stroke="#0F2A22" strokeWidth="1.2" />
                <ellipse cx="22" cy="38" rx="10" ry="18" fill="#93324A" fillOpacity=".45" />
                <path d="M16 14L30 0L44 14Z" fill="#7B273A" />
                <path d="M15 16C21 20 39 20 45 16" stroke="#C8A24A" strokeWidth="3" className="d-stk" />
                <path d="M30 18l-7 10m7-10l7 10" stroke="#C8A24A" strokeWidth="1.8" className="d-stk" />
              </g>
              <g transform="translate(204 136) rotate(-7)">
                <rect width="44" height="62" rx="4" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.2" />
                <rect x="18" width="8" height="62" fill="#7B273A" />
                <rect y="25" width="44" height="7" fill="#7B273A" />
                <path d="M22 0C14 -11 5 -8 8 -1C9 2 15 2 22 0ZM22 0C30 -11 39 -8 36 -1C35 2 29 2 22 0Z" fill="#7B273A" />
                <circle cx="22" cy="-1" r="2.6" fill="#C8A24A" />
              </g>
              <g transform="translate(246 128) rotate(6)">
                <rect width="32" height="58" rx="3.5" fill="#173B30" stroke="#C8A24A" strokeWidth="1.2" />
                <rect x="13" width="6" height="58" fill="#F6F1E7" />
                <rect y="22" width="32" height="6" fill="#F6F1E7" />
                <path d="M16 0C10 -9 3 -6 6 -1C7 1.5 11 1.5 16 0ZM16 0C22 -9 29 -6 26 -1C25 1.5 21 1.5 16 0Z" fill="#7B273A" />
              </g>
              <g transform="translate(222 110) rotate(13)">
                <rect width="28" height="25" rx="3" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.1" />
                <rect x="11" width="6" height="25" fill="#C8A24A" />
                <rect y="10" width="28" height="5" fill="#C8A24A" />
                <path d="M14 0C9 -7 3 -5 5 -1C6 1 10 1 14 0ZM14 0C19 -7 25 -5 23 -1C22 1 18 1 14 0Z" fill="#C8A24A" />
              </g>
              <g transform="translate(270 154) rotate(10)">
                <rect width="42" height="48" rx="4" fill="#0F2A22" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="17" width="8" height="48" fill="#C8A24A" />
                <rect y="20" width="42" height="7" fill="#C8A24A" />
                <path d="M21 0C15 -9 7 -6 9 -1C10 2 15 2 21 0ZM21 0C27 -9 35 -6 33 -1C32 2 27 2 21 0Z" fill="#C8A24A" />
              </g>
              <g transform="translate(190 188) rotate(-4)">
                <rect width="40" height="40" rx="4" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.1" />
                <rect x="16.5" width="7" height="40" fill="#0F2A22" />
                <rect y="16.5" width="40" height="7" fill="#0F2A22" />
                <circle cx="20" cy="0" r="3.4" fill="#F6F1E7" stroke="#7B273A" strokeWidth=".9" />
              </g>
              <g transform="translate(226 196) rotate(2)">
                <rect width="56" height="38" rx="4" fill="#7B273A" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="24" width="8" height="38" fill="#C8A24A" />
                <rect y="16" width="56" height="6" fill="#C8A24A" />
                <path d="M28 0C21 -9 13 -6 15 -1C16 2 22 2 28 0ZM28 0C35 -9 43 -6 41 -1C40 2 34 2 28 0Z" fill="#F6F1E7" />
              </g>
              <g transform="translate(280 190) rotate(12)">
                <rect width="32" height="34" rx="3.5" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.1" />
                <rect x="13" width="6" height="34" fill="#7B273A" />
                <rect y="14" width="32" height="6" fill="#7B273A" />
                <path d="M16 0C11 -7 5 -5 7 -1C8 1.5 12 1.5 16 0ZM16 0C21 -7 27 -5 25 -1C24 1.5 20 1.5 16 0Z" fill="#7B273A" />
              </g>
            </g>

            {/* Santa "thatha" — seated slightly higher so coat & gold belt show cleanly */}
            <g transform="translate(304 86)">
              {/* Reins arm */}
              <path d="M78 106C93 105 104 104 114 103" stroke="#B3263E" strokeWidth="15" className="d-stk" />
              <circle cx="109" cy="103" r="7.2" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
              <circle cx="115" cy="103" r="6.4" fill="#4A2E20" />

              {/* Raised waving arm */}
              <g className="santa-wave-arm">
                <path d="M74 96C88 80 99 66 105 49" stroke="#B3263E" strokeWidth="17" className="d-stk" />
                <circle cx="104" cy="49" r="9.2" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
                <ellipse cx="110" cy="39" rx="7.2" ry="8.5" transform="rotate(14 110 39)" fill="#4A2E20" />
                <ellipse cx="102" cy="42" rx="3.8" ry="5.5" transform="rotate(-24 102 42)" fill="#4A2E20" />
              </g>

              {/* Red coat (#B3263E) */}
              <path d="M14 156C14 114 31 86 54 86C77 86 94 114 94 156Z" fill="#B3263E" />
              <path d="M15 156C15 120 28 95 45 88C32 101 26 125 28 156Z" fill="#8E1B2F" fillOpacity=".52" />
              <path d="M28 89C37 98 71 98 80 89C73 84 65 82 54 82C43 82 35 84 28 89Z" fill="#F6F1E7" stroke="#E2D8C4" />
              <rect x="47" y="92" width="14" height="58" rx="5" fill="#F6F1E7" />
              <rect x="16" y="124" width="76" height="10.5" rx="3.5" fill="#162922" />
              <rect x="45" y="121" width="18" height="16.5" rx="3" fill="none" stroke="#C8A24A" strokeWidth="3.2" />

              {/* Warm grandfatherly face */}
              <circle cx="55" cy="59" r="22.5" fill="#EFC6A8" />
              <circle cx="33" cy="60" r="4.5" fill="#E6B695" />
              <ellipse cx="44.5" cy="64" rx="4.4" ry="2.9" fill="#DC7C7E" fillOpacity=".5" />
              <ellipse cx="66.5" cy="64" rx="4.4" ry="2.9" fill="#DC7C7E" fillOpacity=".5" />

              {/* Clear bronze-gold round "thatha" spectacles */}
              <circle cx="47.2" cy="55.5" r="6" fill="#FFF9EE" fillOpacity=".32" stroke="#9B7222" strokeWidth="1.9" />
              <circle cx="62.8" cy="55.5" r="6" fill="#FFF9EE" fillOpacity=".32" stroke="#9B7222" strokeWidth="1.9" />
              <line x1="53.2" y1="55.5" x2="56.8" y2="55.5" stroke="#9B7222" strokeWidth="1.8" />

              {/* Smiling eyes & brows */}
              <path d="M44.2 55.8Q47.2 53 50.2 55.8M59.8 55.8Q62.8 53 65.8 55.8" stroke="#2D1D14" strokeWidth="1.9" className="d-stk" />
              <path d="M41.5 47.4Q47.2 44.2 51.5 47.2M58.5 47.2Q62.8 44.2 68.5 47.4" stroke="#F6F1E7" strokeWidth="2.9" className="d-stk" />

              {/* Nose, lush beard, warm smile & curled moustache */}
              <ellipse cx="55" cy="60.5" rx="4.2" ry="3.4" fill="#DC9884" />
              <path d="M32 61C29 73 32 88 39 97C45 104 51 107 56 107C61 107 68 103 73 95C79 86 81 72 78 61C72 67 65 69 55 69C46 69 38 67 32 61Z" fill="#F6F1E7" stroke="#E2D8C4" />
              <path d="M40 80C44 90 50 96 55 96C61 96 67 90 71 80" stroke="#DFD4BC" strokeWidth="1.4" className="d-stk" />
              <path d="M50 70Q55 75.5 60 70" stroke="#9B4D50" strokeWidth="2" className="d-stk" />
              <path d="M55 64C50 61 42 62 39 67C44 69 51 69 55 66C59 69 66 69 71 67C68 62 60 61 55 64Z" fill="#FCF9F2" stroke="#DFD5BF" strokeWidth=".9" />

              {/* Hat (#B3263E) */}
              <path d="M33 43C32 22 44 8 61 8C72 8 81 15 80 28C79 34 77 38 75 43Z" fill="#B3263E" />
              <path d="M40 16C28 19 18 27 14 38C20 35 28 33 34 36C36 28 37 22 40 16Z" fill="#B3263E" />
              <path d="M27 42C27 36 33 34 40 35C46 33 55 33 63 35C70 33 78 35 81 40C83 45 78 49 71 48C63 49 48 49 38 48C31 49 27 46 27 42Z" fill="#F6F1E7" stroke="#E2D8C4" />
              <circle cx="12" cy="40" r="8" fill="#F6F1E7" stroke="#E2D8C4" />
            </g>

            {/* Curved gold-trimmed sleigh */}
            <g>
              <path d="M170 226H426C418 268 396 292 352 292H210C184 292 172 266 170 226Z" fill="#0C211B" fillOpacity=".76" />
              <path
                d="M160 218C166 268 190 306 240 306H382C424 306 448 280 458 246C463 230 473 222 484 225C477 258 458 326 384 326H216C166 326 146 278 160 218Z"
                fill="url(#ss-sh)"
                stroke="#C8A24A"
                strokeWidth="2.8"
              />
              <path
                d="M152 218C149 207 157 199 167 203C174 206 177 213 180 222C188 250 208 266 242 266H380C408 266 428 251 440 231C446 221 456 216 465 221C471 225 471 233 466 238"
                stroke="#F6F1E7"
                strokeWidth="8.2"
                className="d-stk"
              />
              <path
                d="M152 218C149 207 157 199 167 203C174 206 177 213 180 222C188 250 208 266 242 266H380C408 266 428 251 440 231C446 221 456 216 465 221"
                stroke="#C8A24A"
                strokeWidth="1.9"
                className="d-stk"
              />
              <path
                d="M210 294C232 280 260 280 282 294C304 308 332 308 354 294C370 284 384 284 394 292"
                stroke="#C8A24A"
                strokeWidth="2.3"
                className="d-stk"
              />
              <path d="M302 276l2.6 6 6 2.6-6 2.6-2.6 6-2.6-6-6-2.6 6-2.6Z" fill="#C8A24A" />
              <path d="M230 324V350M318 324V350M398 320V350" stroke="#C8A24A" strokeWidth="5.4" className="d-stk" />
              <path
                d="M154 350H422C458 350 482 333 491 305C495 292 488 282 478 282C470 282 465 290 468 298"
                stroke="#C8A24A"
                strokeWidth="6.8"
                className="d-stk"
              />
              <path d="M170 348H416C444 348 463 336 472 318" stroke="#F6F1E7" strokeOpacity=".5" strokeWidth="1.5" className="d-stk" />
              <circle cx="458" cy="240" r="4.2" fill="none" stroke="#C8A24A" strokeWidth="2.2" />
            </g>

            {/* Continuous harness lines cleanly routed below throats & clear of antlers */}
            <path
              d="M418 189C478 190 520 189 563 187C632 184 686 184 741 180C828 174 912 206 989 224"
              stroke="#C8A24A"
              strokeWidth="1.7"
              strokeOpacity=".88"
              className="d-stk"
            />
            <path
              d="M458 240C516 266 582 280 642 280C706 280 762 278 820 274C886 269 940 248 989 224"
              stroke="#7B273A"
              strokeWidth="2.1"
              strokeOpacity=".9"
              className="d-stk"
            />
            <path
              d="M458 240C516 266 582 280 642 280C706 280 762 278 820 274C886 269 940 248 989 224"
              stroke="#C8A24A"
              strokeWidth="1.2"
              strokeDasharray="6 5"
              strokeOpacity=".85"
              className="d-stk"
            />

            {/* 5 staggered graceful reindeer */}
            {DEER.map((d) => (
              <Reindeer key={d.id} d={d} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
