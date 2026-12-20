/**
 * Original editorial Santa "thatha" sleigh & 5-reindeer hero illustration.
 * Transparent background so it glides seamlessly across the twilight sky.
 *
 * Palette:
 * - Santa coat & hat: #B3263E (coat only) with #F6F1E7 fur trim
 * - Sleigh & harness: #7B273A berry, #0F2A22 evergreen, #C8A24A gold, #F6F1E7 cream
 * - Reindeer: #8A5A3C warm brown body, #EFE3CF cream chest/belly, #5B3A28 legs/hooves
 *
 * Decorative only (aria-hidden). Respects prefers-reduced-motion via CSS.
 */

interface LegPose {
  frontNear: string;
  frontFar: string;
  backNear: string;
  backFar: string;
}

interface ReindeerSpec {
  id: string;
  x: number;
  y: number;
  scale: number;
  headTilt: number;
  delay: string;
  isLead?: boolean;
  farLayer?: boolean;
  pose: LegPose;
}

const REINDEER_TEAM: ReindeerSpec[] = [
  // Back-far (extended graceful leap)
  {
    id: 'r1',
    x: 512,
    y: 184,
    scale: 0.86,
    headTilt: -6,
    delay: '0s',
    farLayer: true,
    pose: {
      frontNear: 'M64 52 C69 59 78 65 88 64 C93 64 96 67 98 70',
      frontFar: 'M60 52 C64 60 72 67 80 72 C84 74 87 77 88 80',
      backNear: 'M29 50 C22 57 14 63 5 65 C1 66 -2 69 -4 72',
      backFar: 'M33 50 C28 59 22 67 16 74 C14 77 12 80 11 82',
    },
  },
  // Mid-far (reaching stride)
  {
    id: 'r3',
    x: 664,
    y: 174,
    scale: 0.89,
    headTilt: -3,
    delay: '-0.48s',
    farLayer: true,
    pose: {
      frontNear: 'M64 52 C71 57 81 61 91 58 C95 57 99 59 102 62',
      frontFar: 'M60 52 C63 62 67 71 63 80 C62 82 62 85 64 87',
      backNear: 'M29 50 C22 56 13 60 4 59 C0 59 -3 61 -5 64',
      backFar: 'M33 50 C29 60 27 70 30 79 C31 82 31 85 29 87',
    },
  },
  // Back-near (gathered tuck)
  {
    id: 'r2',
    x: 568,
    y: 228,
    scale: 0.98,
    headTilt: 3,
    delay: '-0.28s',
    pose: {
      frontNear: 'M64 52 C68 61 73 68 70 76 C68 80 68 83 71 86',
      frontFar: 'M60 52 C68 59 77 65 86 64 C90 64 94 66 96 70',
      backNear: 'M29 50 C24 58 21 67 24 76 C25 79 25 82 22 85',
      backFar: 'M33 50 C25 57 17 62 8 64 C4 65 1 68 -1 71',
    },
  },
  // Mid-near (powerful push-off)
  {
    id: 'r4',
    x: 726,
    y: 220,
    scale: 1.01,
    headTilt: 1,
    delay: '-0.14s',
    pose: {
      frontNear: 'M64 52 C70 59 80 63 90 61 C94 60 98 63 100 66',
      frontFar: 'M60 52 C66 60 72 68 75 76 C76 79 79 82 82 83',
      backNear: 'M29 50 C21 56 12 61 3 63 C-1 64 -4 67 -6 70',
      backFar: 'M33 50 C26 59 19 67 13 75 C11 78 10 81 12 84',
    },
  },
  // Lead reindeer (heroic high leap, glowing red nose, gold bell, breath puff)
  {
    id: 'r5',
    x: 872,
    y: 186,
    scale: 1.08,
    headTilt: -5,
    delay: '-0.38s',
    isLead: true,
    pose: {
      frontNear: 'M64 52 C72 56 83 58 93 53 C97 51 101 52 104 55',
      frontFar: 'M60 52 C66 61 74 68 83 71 C87 72 90 74 92 78',
      backNear: 'M29 50 C21 55 12 58 2 57 C-2 57 -5 59 -7 62',
      backFar: 'M33 50 C25 58 17 66 10 73 C7 76 6 79 7 82',
    },
  },
];

function ReindeerFigure({ spec }: { spec: ReindeerSpec }) {
  const { x, y, scale, headTilt, delay, isLead, farLayer, pose } = spec;
  const bodyFill = farLayer ? 'url(#ss-deer-far)' : 'url(#ss-deer-body)';
  const legFarColor = farLayer ? '#43281B' : '#4E3020';
  const legNearColor = farLayer ? '#503223' : '#5B3A28';

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g
        className="reindeer-bob"
        style={{ animationDelay: delay }}
      >
        {/* Far-side legs */}
        <g
          className="reindeer-leg-front-far"
          style={{ animationDelay: delay }}
          stroke={legFarColor}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={pose.frontFar} strokeWidth="5.2" fill="none" />
          <path d={pose.frontFar} stroke="#361F14" strokeWidth="5.6" strokeDasharray="0 85 10" fill="none" />
        </g>
        <g
          className="reindeer-leg-back-far"
          style={{ animationDelay: delay }}
          stroke={legFarColor}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={pose.backFar} strokeWidth="5.8" fill="none" />
          <path d={pose.backFar} stroke="#361F14" strokeWidth="6" strokeDasharray="0 85 10" fill="none" />
        </g>

        {/* Short upturned tail with cream underside */}
        <path
          d="M22 47 C16 45 12 41 11 36 C16 37 21 40 25 45 Z"
          fill="#8A5A3C"
        />
        <path d="M22 48 C17 47 13 43 12 39 C16 41 20 43 24 47 Z" fill="#EFE3CF" />

        {/* Sleek athletic torso + long graceful neck */}
        <path
          d="M22 48 C22 40 31 37 44 39 C53 40 59 41 64 36 C69 31 73 24 77 19 L85 23 C81 31 79 40 76 49 C74 56 66 61 56 60 C46 59 40 55 33 55 C26 55 22 52 22 48 Z"
          fill={bodyFill}
        />

        {/* Soft two-tone warm highlight along spine */}
        {!farLayer && (
          <path
            d="M27 42 C36 39 49 41 61 40 C67 39 73 30 78 21"
            stroke="#A57150"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeOpacity="0.65"
            fill="none"
          />
        )}

        {/* Cream chest, throat & belly */}
        <path
          d="M78 26 C77 35 76 44 73 51 C69 57 62 60 53 59 C46 58 40 55 34 54 C41 53 49 54 57 53 C65 51 70 46 73 38 C75 33 76 29 78 26 Z"
          fill="#EFE3CF"
          fillOpacity={farLayer ? 0.85 : 0.96}
        />

        {/* Near-side front leg */}
        <g
          className="reindeer-leg-front-near"
          style={{ animationDelay: delay }}
          stroke={legNearColor}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={pose.frontNear} strokeWidth="5.8" fill="none" />
          <path d={pose.frontNear} stroke="#361F14" strokeWidth="6.2" strokeDasharray="0 85 10" fill="none" />
        </g>

        {/* Near-side back leg with rounded thigh */}
        <g
          className="reindeer-leg-back-near"
          style={{ animationDelay: delay }}
          stroke={legNearColor}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={pose.backNear} strokeWidth="6.8" fill="none" />
          <path d={pose.backNear} stroke="#361F14" strokeWidth="6.5" strokeDasharray="0 85 10" fill="none" />
        </g>
        <ellipse cx="30" cy="48" rx="9" ry="7.5" fill={bodyFill} transform="rotate(-14 30 48)" />

        {/* Harness girth strap + collar */}
        <path
          d="M52 40 C51 47 51 53 53 59"
          stroke="#7B273A"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M52 40 C51 47 51 53 53 59"
          stroke="#C8A24A"
          strokeWidth="0.9"
          strokeDasharray="2 3"
          fill="none"
        />
        {/* Berry & gold collar around base of neck */}
        <path
          d="M62 38 C66 42 71 45 76 44"
          stroke="#7B273A"
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M63 38 C67 41.5 71 44 75.5 43.2"
          stroke="#C8A24A"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Small dangling gold bell on collar */}
        <circle
          cx={isLead ? 74 : 72}
          cy={isLead ? 46.5 : 45.8}
          r={isLead ? 3.2 : 2.1}
          fill="#C8A24A"
          stroke="#5B3A28"
          strokeWidth="0.6"
        />
        <circle
          cx={isLead ? 73.2 : 71.5}
          cy={isLead ? 45.6 : 45.2}
          r={isLead ? 0.9 : 0.6}
          fill="#F6F1E7"
        />
        {!isLead && (
          <circle cx="67.5" cy="43.5" r="1.4" fill="#C8A24A" />
        )}

        {/* Articulated slim head, ears, branching gold-tinted antlers */}
        <g transform={`translate(81 20) rotate(${headTilt})`}>
          {/* Far branching antler */}
          <path
            d="M0 -4 C-3 -13 -8 -20 -13 -24 M-4 -14 C-1 -17 1 -20 1 -24 M-8 -19 C-12 -19 -15 -17 -17 -14"
            stroke="#AE8C44"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.78"
          />

          {/* Near branching antler (organic tapered curves with gold tint) */}
          <path
            d="M3 -3 C2 -13 5 -22 1 -30 M3 -12 C9 -13 13 -17 15 -22 M3 -18 C-2 -20 -5 -24 -6 -28 M2 -24 C7 -25 10 -28 11 -32"
            stroke="#C8A24A"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M3 -3 C2 -10 4 -16 3 -22"
            stroke="#EFE3CF"
            strokeWidth="0.7"
            strokeLinecap="round"
            strokeOpacity="0.45"
            fill="none"
          />

          {/* Upright pointed ear */}
          <path
            d="M-1 -2 C-5 -6 -8 -12 -6 -16 C-2 -14 2 -9 2 -3 Z"
            fill={bodyFill}
          />
          <path d="M-1 -4 C-3.5 -7 -5.5 -10.5 -4.5 -13 C-2 -11.5 0 -8 0.5 -4 Z" fill="#EFE3CF" opacity="0.75" />

          {/* Slim sculpted reindeer head */}
          <path
            d="M-5 2 C-4 -3 2 -6 8 -4 C13 -2 18 1 22 4 C24 6 23 10 19 11 C13 12 8 11 2 12 C-3 12 -6 7 -5 2 Z"
            fill={bodyFill}
          />
          {/* Cream lower jaw / cheek highlight */}
          <path
            d="M1 10 C6 11 13 11 18 9.5 C15 11.5 8 12.2 1 11.5 Z"
            fill="#EFE3CF"
            opacity="0.7"
          />

          {/* Berry bridle strap */}
          <path
            d="M13 0.5 C13.5 4 13.2 7.5 12.2 10.5 M2 6 C6 6.5 10 6.2 13.5 5.5"
            stroke="#7B273A"
            strokeWidth="1.25"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="13" cy="5.8" r="1.1" fill="#C8A24A" />

          {/* Expressive small eye */}
          <ellipse cx="8.8" cy="2.6" rx="1.6" ry="1.8" fill="#23150D" />
          <circle cx="9.3" cy="2.0" r="0.6" fill="#F6F1E7" />

          {/* Nose (dark nose, or lead reindeer glowing red nose + breath puff) */}
          {isLead ? (
            <>
              {/* Faint soft breath puff in cold night air */}
              <g className="breath-puff" fill="#F6F1E7">
                <ellipse cx="30" cy="10" rx="5.2" ry="2.7" opacity="0.32" />
                <ellipse cx="37" cy="12" rx="4.2" ry="2.1" opacity="0.22" />
                <ellipse cx="43" cy="13.5" rx="2.8" ry="1.5" opacity="0.14" />
              </g>
              {/* Glowing radial nose halo */}
              <circle
                cx="22.5"
                cy="6.5"
                r="11"
                fill="url(#ss-rudolph-glow)"
                className="rudolph-glow"
              />
              <circle cx="22.2" cy="6.2" r="3.4" fill="#D92D3E" />
              <circle cx="21.4" cy="5.2" r="1.1" fill="#FFD3D3" opacity="0.85" />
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
    <div
      className={`relative aspect-[1080/390] w-full select-none ${className}`}
      aria-hidden="true"
    >
      {/* Enter from the left edge over 2.5s ease-out */}
      <div className="sleigh-fly-in h-full w-full">
        {/* Continuous gentle 6s float & slight tilt loop */}
        <div className="sleigh-bob h-full w-full">
          <svg
            viewBox="0 36 1080 390"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="ss-trail-main" x1="10" y1="292" x2="210" y2="250" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
                <stop offset="55%" stopColor="#C8A24A" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="ss-trail-soft" x1="0" y1="330" x2="188" y2="288" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
                <stop offset="100%" stopColor="#C8A24A" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="ss-sleigh-hull" x1="170" y1="210" x2="470" y2="335" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8E2E44" />
                <stop offset="58%" stopColor="#7B273A" />
                <stop offset="100%" stopColor="#581A28" />
              </linearGradient>
              <linearGradient id="ss-deer-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9A6848" />
                <stop offset="60%" stopColor="#8A5A3C" />
                <stop offset="100%" stopColor="#6D442B" />
              </linearGradient>
              <linearGradient id="ss-deer-far" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#835538" />
                <stop offset="100%" stopColor="#633D26" />
              </linearGradient>
              <radialGradient id="ss-sleigh-halo" cx="340" cy="235" r="205" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0.22" />
                <stop offset="52%" stopColor="#F6F1E7" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="ss-rudolph-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF6B6B" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#E63946" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#E63946" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Warm ambient halo behind Santa & sleigh */}
            <circle cx="335" cy="235" r="205" fill="url(#ss-sleigh-halo)" />

            {/* Trailing gold sparkle ribbons behind sleigh */}
            <g>
              <path
                d="M16 300 C74 288 130 274 202 266"
                stroke="url(#ss-trail-main)"
                strokeWidth="2.4"
                strokeDasharray="7 9"
                strokeLinecap="round"
              />
              <path
                d="M8 336 C68 324 128 310 190 300"
                stroke="url(#ss-trail-soft)"
                strokeWidth="1.5"
                strokeDasharray="3 8"
                strokeLinecap="round"
              />
              <path d="M98 258 l2.2 5.8 5.8 2.2 -5.8 2.2 -2.2 5.8 -2.2 -5.8 -5.8 -2.2 5.8 -2.2 2.2 -5.8 Z" fill="#C8A24A" opacity="0.92" />
              <path d="M148 298 l1.8 4.8 4.8 1.8 -4.8 1.8 -1.8 4.8 -1.8 -4.8 -4.8 -1.8 4.8 -1.8 1.8 -4.8 Z" fill="#F6F1E7" opacity="0.85" />
              <path d="M58 310 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 1.5 -4 Z" fill="#C8A24A" opacity="0.7" />
              <circle cx="122" cy="284" r="2.2" fill="#F6F1E7" opacity="0.72" />
              <circle cx="78" cy="280" r="1.6" fill="#C8A24A" opacity="0.78" />
              <circle cx="164" cy="252" r="1.8" fill="#C8A24A" opacity="0.68" />
              <circle cx="38" cy="322" r="1.5" fill="#F6F1E7" opacity="0.54" />
            </g>

            {/* Falling gold sparkles drifting gently from the sleigh */}
            <g fill="#C8A24A">
              <path className="sparkle-drop" d="M210 340 l1.6 4.2 4.2 1.6 -4.2 1.6 -1.6 4.2 -1.6 -4.2 -4.2 -1.6 4.2 -1.6 1.6 -4.2 Z" />
              <path className="sparkle-drop sparkle-drop-delay-1" fill="#F6F1E7" d="M264 348 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4 1.4 -3.6 Z" />
              <circle className="sparkle-drop sparkle-drop-delay-2" cx="236" cy="356" r="2" />
            </g>

            {/* ============================================================== */}
            {/* GIFT SACK + 7 WRAPPED GIFT BOXES PILED HIGH IN SLEIGH          */}
            {/* ============================================================== */}
            <g>
              {/* Overflowing berry gift sack */}
              <g transform="translate(172 178) rotate(-12)">
                <ellipse cx="30" cy="44" rx="31" ry="33" fill="#7B273A" stroke="#0F2A22" strokeWidth="1.2" />
                <ellipse cx="22" cy="38" rx="10" ry="18" fill="#93324A" fillOpacity="0.45" />
                <path d="M16 14 L30 0 L44 14 Z" fill="#7B273A" />
                <path d="M15 16 C21 20 39 20 45 16" stroke="#C8A24A" strokeWidth="3" strokeLinecap="round" />
                <path d="M30 18 l-7 10 m7 -10 l7 10" stroke="#C8A24A" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="23" cy="28" r="2.2" fill="#C8A24A" />
                <circle cx="37" cy="28" r="2.2" fill="#C8A24A" />
              </g>

              {/* Box 1: Tall cream box with berry ribbon & bow */}
              <g transform="translate(208 138) rotate(-7)">
                <rect x="0" y="0" width="44" height="62" rx="4" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.2" />
                <rect x="18" y="0" width="8" height="62" fill="#7B273A" />
                <rect x="0" y="25" width="44" height="7" fill="#7B273A" />
                <path d="M22 0 C14 -11 5 -8 8 -1 C9 2 15 2 22 0 Z M22 0 C30 -11 39 -8 36 -1 C35 2 29 2 22 0 Z" fill="#7B273A" />
                <circle cx="22" cy="-1" r="2.6" fill="#C8A24A" />
              </g>

              {/* Box 2: Tall narrow evergreen box with cream ribbon & berry bow */}
              <g transform="translate(250 130) rotate(6)">
                <rect x="0" y="0" width="32" height="58" rx="3.5" fill="#173B30" stroke="#C8A24A" strokeWidth="1.2" />
                <rect x="13" y="0" width="6" height="58" fill="#F6F1E7" />
                <rect x="0" y="22" width="32" height="6" fill="#F6F1E7" />
                <path d="M16 0 C10 -9 3 -6 6 -1 C7 1.5 11 1.5 16 0 Z M16 0 C22 -9 29 -6 26 -1 C25 1.5 21 1.5 16 0 Z" fill="#7B273A" />
              </g>

              {/* Box 3: Small cream box perched on top with gold ribbon */}
              <g transform="translate(226 112) rotate(13)">
                <rect x="0" y="0" width="28" height="25" rx="3" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.1" />
                <rect x="11" y="0" width="6" height="25" fill="#C8A24A" />
                <rect x="0" y="10" width="28" height="5" fill="#C8A24A" />
                <path d="M14 0 C9 -7 3 -5 5 -1 C6 1 10 1 14 0 Z M14 0 C19 -7 25 -5 23 -1 C22 1 18 1 14 0 Z" fill="#C8A24A" />
              </g>

              {/* Box 4: Medium evergreen box with gold ribbon */}
              <g transform="translate(274 156) rotate(10)">
                <rect x="0" y="0" width="42" height="48" rx="4" fill="#0F2A22" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="17" y="0" width="8" height="48" fill="#C8A24A" />
                <rect x="0" y="20" width="42" height="7" fill="#C8A24A" />
                <path d="M21 0 C15 -9 7 -6 9 -1 C10 2 15 2 21 0 Z M21 0 C27 -9 35 -6 33 -1 C32 2 27 2 21 0 Z" fill="#C8A24A" />
              </g>

              {/* Box 5: Square gold box with evergreen ribbon & cream bow */}
              <g transform="translate(194 190) rotate(-4)">
                <rect x="0" y="0" width="40" height="40" rx="4" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.1" />
                <rect x="16.5" y="0" width="7" height="40" fill="#0F2A22" />
                <rect x="0" y="16.5" width="40" height="7" fill="#0F2A22" />
                <circle cx="20" cy="0" r="3.4" fill="#F6F1E7" stroke="#7B273A" strokeWidth="0.9" />
              </g>

              {/* Box 6: Wide berry box with gold ribbon & cream bow */}
              <g transform="translate(230 198) rotate(2)">
                <rect x="0" y="0" width="56" height="38" rx="4" fill="#7B273A" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="24" y="0" width="8" height="38" fill="#C8A24A" />
                <rect x="0" y="16" width="56" height="6" fill="#C8A24A" />
                <path d="M28 0 C21 -9 13 -6 15 -1 C16 2 22 2 28 0 Z M28 0 C35 -9 43 -6 41 -1 C40 2 34 2 28 0 Z" fill="#F6F1E7" />
              </g>

              {/* Box 7: Compact gold box tucked right behind Santa */}
              <g transform="translate(284 192) rotate(12)">
                <rect x="0" y="0" width="32" height="34" rx="3.5" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.1" />
                <rect x="13" y="0" width="6" height="34" fill="#7B273A" />
                <rect x="0" y="14" width="32" height="6" fill="#7B273A" />
                <path d="M16 0 C11 -7 5 -5 7 -1 C8 1.5 12 1.5 16 0 Z M16 0 C21 -7 27 -5 25 -1 C24 1.5 20 1.5 16 0 Z" fill="#7B273A" />
              </g>
            </g>

            {/* ============================================================== */}
            {/* SANTA "THATHA" — warm grandfatherly hero (#B3263E coat only)   */}
            {/* ============================================================== */}
            <g transform="translate(310 98)">
              {/* Left arm reaching forward holding the gold reins */}
              <path
                d="M78 104 C93 102 104 102 114 100"
                stroke="#B3263E"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <circle cx="109" cy="101" r="7.2" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
              <circle cx="115" cy="100" r="6.5" fill="#4A2E20" />

              {/* Raised waving right arm (gentle pivot animation) */}
              <g className="santa-wave-arm">
                <path
                  d="M74 94 C88 80 99 66 105 49"
                  stroke="#B3263E"
                  strokeWidth="17"
                  strokeLinecap="round"
                />
                <path
                  d="M78 90 C89 79 97 67 102 54"
                  stroke="#8E1B2F"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeOpacity="0.45"
                />
                {/* Fluffy cream fur cuff */}
                <circle cx="104" cy="49" r="9.2" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
                {/* Cozy dark brown glove waving */}
                <ellipse cx="110" cy="39" rx="7.2" ry="8.5" transform="rotate(14 110 39)" fill="#4A2E20" />
                <ellipse cx="102" cy="42" rx="3.8" ry="5.5" transform="rotate(-24 102 42)" fill="#4A2E20" />
              </g>

              {/* Santa's jolly red coat torso (#B3263E) */}
              <path
                d="M14 148 C14 112 31 86 54 86 C77 86 94 112 94 148 Z"
                fill="#B3263E"
              />
              {/* Soft shadow along back fold of coat */}
              <path
                d="M15 148 C15 117 28 94 45 88 C32 100 26 122 28 148 Z"
                fill="#8E1B2F"
                fillOpacity="0.55"
              />
              {/* Plush white fur collar & center placket */}
              <path
                d="M28 89 C37 98 71 98 80 89 C73 84 65 82 54 82 C43 82 35 84 28 89 Z"
                fill="#F6F1E7"
                stroke="#E2D8C4"
                strokeWidth="1"
              />
              <rect x="47" y="92" width="14" height="54" rx="5" fill="#F6F1E7" />
              {/* Coat belt & bevelled gold buckle */}
              <rect x="16" y="122" width="76" height="10.5" rx="3.5" fill="#162922" />
              <rect x="45" y="119" width="18" height="16.5" rx="3" fill="none" stroke="#C8A24A" strokeWidth="3.2" />
              <line x1="54" y1="127" x2="59" y2="127" stroke="#C8A24A" strokeWidth="2.2" strokeLinecap="round" />

              {/* Head — warm grandfatherly face */}
              <circle cx="55" cy="59" r="22.5" fill="#EFC6A8" />
              <circle cx="33" cy="60" r="4.5" fill="#E6B695" />
              {/* Soft rosy cheeks */}
              <ellipse cx="44.5" cy="63.5" rx="4.2" ry="2.8" fill="#DC7C7E" fillOpacity="0.45" />
              <ellipse cx="66.5" cy="63.5" rx="4.2" ry="2.8" fill="#DC7C7E" fillOpacity="0.45" />

              {/* Friendly round gold spectacles */}
              <circle cx="47.5" cy="55.5" r="5.6" fill="#F6F1E7" fillOpacity="0.2" stroke="#C8A24A" strokeWidth="1.4" />
              <circle cx="62.5" cy="55.5" r="5.6" fill="#F6F1E7" fillOpacity="0.2" stroke="#C8A24A" strokeWidth="1.4" />
              <line x1="53.1" y1="55.5" x2="56.9" y2="55.5" stroke="#C8A24A" strokeWidth="1.4" />

              {/* Kind smiling eyes & fluffy white eyebrows */}
              <path d="M44.5 55.6 Q47.5 53 50.5 55.6" stroke="#2D1D14" strokeWidth="1.9" strokeLinecap="round" fill="none" />
              <path d="M59.5 55.6 Q62.5 53 65.5 55.6" stroke="#2D1D14" strokeWidth="1.9" strokeLinecap="round" fill="none" />
              <path d="M42.5 48.2 Q47.5 45.2 51.5 48" stroke="#F6F1E7" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              <path d="M58.5 48 Q62.5 45.2 67.5 48.2" stroke="#F6F1E7" strokeWidth="2.8" strokeLinecap="round" fill="none" />

              {/* Warm rounded nose */}
              <ellipse cx="55.5" cy="60.5" rx="4.2" ry="3.4" fill="#DC9884" />
              <ellipse cx="54.2" cy="59.4" rx="1.4" ry="0.9" fill="#F8DCC9" fillOpacity="0.7" />

              {/* Lush multi-layered white grandfatherly beard */}
              <path
                d="M32 61 C29 73 32 88 39 97 C45 104 51 107 56 107 C61 107 68 103 73 95 C79 86 81 72 78 61 C72 67 65 69 55 69 C46 69 38 67 32 61 Z"
                fill="#F6F1E7"
                stroke="#E2D8C4"
                strokeWidth="1.1"
              />
              {/* Subtle sculpted beard tufts for texture */}
              <path
                d="M40 80 C44 90 50 96 55 96 C61 96 67 90 71 80"
                stroke="#E0D5BE"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Warm joyful smile tucked beneath moustache */}
              <path d="M50 70 Q55.5 75.5 61 70" stroke="#9B4D50" strokeWidth="2" strokeLinecap="round" fill="none" />

              {/* Jaunty curled white moustache */}
              <path
                d="M55 64 C50 61 42 62 39 67 C44 69 51 69 55 66 C59 69 66 69 71 67 C68 62 60 61 55 64 Z"
                fill="#FCF9F2"
                stroke="#DFD5BF"
                strokeWidth="0.9"
              />

              {/* Red Santa hat (#B3263E) drooping back-left with fluffy brim & pom-pom */}
              <path
                d="M33 43 C32 22 44 8 61 8 C72 8 81 15 80 28 C79 34 77 38 75 43 Z"
                fill="#B3263E"
              />
              <path
                d="M40 16 C28 19 18 27 14 38 C20 35 28 33 34 36 C36 28 37 22 40 16 Z"
                fill="#B3263E"
              />
              <path
                d="M34 36 C37 27 42 18 52 13"
                stroke="#8E1B2F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeOpacity="0.45"
                fill="none"
              />
              {/* Fluffy scalloped cream fur brim */}
              <path
                d="M27 42 C27 36 33 34 40 35 C46 33 55 33 63 35 C70 33 78 35 81 40 C83 45 78 49 71 48 C63 49 48 49 38 48 C31 49 27 46 27 42 Z"
                fill="#F6F1E7"
                stroke="#E2D8C4"
                strokeWidth="1"
              />
              {/* Plump hat pom-pom */}
              <circle cx="12" cy="40" r="8" fill="#F6F1E7" stroke="#E2D8C4" strokeWidth="1" />
              <circle cx="10" cy="37.5" r="2.2" fill="#FFFFFF" fillOpacity="0.7" />
            </g>

            {/* ============================================================== */}
            {/* ORNATE CURVED GOLD-TRIMMED SLEIGH (berry + cream + gold)       */}
            {/* ============================================================== */}
            <g>
              {/* Dark interior seat backing behind gifts & Santa */}
              <path
                d="M174 226 H430 C422 268 400 292 356 292 H214 C188 292 176 266 174 226 Z"
                fill="#0C211B"
                fillOpacity="0.75"
              />

              {/* Curved berry hull with rich two-tone shading */}
              <path
                d="M164 218 C170 268 194 306 244 306 H386 C428 306 452 280 462 246 C467 230 477 222 488 225 C481 258 462 326 388 326 H220 C170 326 150 278 164 218 Z"
                fill="url(#ss-sleigh-hull)"
                stroke="#C8A24A"
                strokeWidth="2.8"
              />

              {/* Sweeping cream & gold upper rail with swan-neck back scroll */}
              <path
                d="M156 218 C153 207 161 199 171 203 C178 206 181 213 184 222 C192 250 212 266 246 266 H384 C412 266 432 251 444 231 C450 221 460 216 469 221 C475 225 475 233 470 238"
                stroke="#F6F1E7"
                strokeWidth="8.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M156 218 C153 207 161 199 171 203 C178 206 181 213 184 222 C192 250 212 266 246 266 H384 C412 266 432 251 444 231 C450 221 460 216 469 221"
                stroke="#C8A24A"
                strokeWidth="1.9"
                strokeLinecap="round"
                fill="none"
              />

              {/* Ornate gold filigree scrollwork on sleigh flank */}
              <path
                d="M214 294 C236 280 264 280 286 294 C308 308 336 308 358 294 C374 284 388 284 398 292"
                stroke="#C8A24A"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M306 276 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6 2.6 -6 Z"
                fill="#C8A24A"
              />
              <circle cx="250" cy="285" r="2.2" fill="#C8A24A" />
              <circle cx="366" cy="285" r="2.2" fill="#C8A24A" />

              {/* Decorative gold runner struts */}
              <path
                d="M234 324 V350 M322 324 V350 M402 320 V350"
                stroke="#C8A24A"
                strokeWidth="5.4"
                strokeLinecap="round"
              />
              <circle cx="234" cy="336" r="3" fill="#C8A24A" />
              <circle cx="322" cy="336" r="3" fill="#C8A24A" />
              <circle cx="402" cy="334" r="3" fill="#C8A24A" />

              {/* Graceful curled gold sleigh runner */}
              <path
                d="M158 350 H426 C462 350 486 333 495 305 C499 292 492 282 482 282 C474 282 469 290 472 298"
                stroke="#C8A24A"
                strokeWidth="6.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <path
                d="M174 348 H420 C448 348 467 336 476 318"
                stroke="#F6F1E7"
                strokeOpacity="0.52"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Tiny brass harness ring at sleigh bow */}
              <circle cx="462" cy="240" r="4.2" fill="none" stroke="#C8A24A" strokeWidth="2.2" />
            </g>

            {/* ============================================================== */}
            {/* CONTINUOUS HARNESS LINES (Santa hand & sleigh -> all 5 deer)   */}
            {/* ============================================================== */}
            {/* Back-row upper gold rein */}
            <path
              d="M424 198 C482 212 528 219 576 220 C634 221 678 214 730 211 C808 207 886 224 952 231"
              stroke="#C8A24A"
              strokeWidth="1.8"
              strokeOpacity="0.92"
              strokeLinecap="round"
              fill="none"
            />
            {/* Secondary berry accent rein */}
            <path
              d="M424 198 C496 232 568 258 641 269 C704 278 750 269 800 262 C858 254 908 242 952 231"
              stroke="#7B273A"
              strokeWidth="2.2"
              strokeOpacity="0.88"
              strokeLinecap="round"
              fill="none"
            />
            {/* Sleigh bow lower gold trace line */}
            <path
              d="M462 240 C518 254 578 265 641 269 C698 273 748 266 800 262 C856 258 906 244 952 231"
              stroke="#C8A24A"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              strokeOpacity="0.85"
              strokeLinecap="round"
              fill="none"
            />
            {/* Cheek rein connecting lead collar to lead bridle */}
            <line
              x1="952"
              y1="231"
              x2="972"
              y2="213"
              stroke="#C8A24A"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* ============================================================== */}
            {/* 5 GRACEFUL STAGGERED REINDEER (far row first for depth)        */}
            {/* ============================================================== */}
            {REINDEER_TEAM.map((spec) => (
              <ReindeerFigure key={spec.id} spec={spec} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
