/**
 * Original editorial Santa-on-sleigh illustration rendered with a transparent
 * background so it flies seamlessly across the full-viewport twilight hero sky.
 *
 * Features:
 * - Ornate berry/cream/gold sleigh loaded with a gift sack and 6 wrapped boxes
 * - Waving Santa Claus (berry coat, cream beard, hat with pom-pom, belt buckle)
 * - 5 leaping reindeer with branched gold antlers, harness lines, and a lead
 *   reindeer wearing a tiny gold bell and berry nose
 * - Soft gold sparkle trail and subtle falling gift sparkles
 *
 * Decorative only (aria-hidden).
 */
export function SantaSleighScene({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative aspect-[1000/288] w-full select-none ${className}`}
      aria-hidden="true"
    >
      {/* Enter from the left edge over 2.5s ease-out */}
      <div className="sleigh-fly-in h-full w-full">
        {/* Continuous gentle 6s bob & slight tilt loop */}
        <div className="sleigh-bob h-full w-full">
          <svg
            viewBox="0 64 1000 288"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="ss-trail-main" x1="12" y1="262" x2="218" y2="232" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
                <stop offset="55%" stopColor="#C8A24A" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="ss-trail-soft" x1="0" y1="298" x2="190" y2="262" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
                <stop offset="100%" stopColor="#C8A24A" stopOpacity="0.42" />
              </linearGradient>
              <radialGradient id="ss-sleigh-glow" cx="290" cy="210" r="185" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C8A24A" stopOpacity="0.22" />
                <stop offset="55%" stopColor="#F6F1E7" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Soft ambient halo behind sleigh & gifts */}
            <circle cx="290" cy="206" r="185" fill="url(#ss-sleigh-glow)" />

            {/* Soft gold sparkle trail behind the sleigh */}
            <g>
              <path
                d="M12 266C68 256 126 244 198 238"
                stroke="url(#ss-trail-main)"
                strokeWidth="2.4"
                strokeDasharray="6 9"
                strokeLinecap="round"
              />
              <path
                d="M4 300C64 290 120 278 182 270"
                stroke="url(#ss-trail-soft)"
                strokeWidth="1.5"
                strokeDasharray="3 8"
                strokeLinecap="round"
              />
              <path d="M92 228l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4Z" fill="#C8A24A" opacity="0.88" />
              <path d="M138 266l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7 1.7-4.6Z" fill="#F6F1E7" opacity="0.8" />
              <path d="M58 278l1.4 3.8 3.8 1.4-3.8 1.4-1.4 3.8-1.4-3.8-3.8-1.4 3.8-1.4 1.4-3.8Z" fill="#C8A24A" opacity="0.65" />
              <circle cx="116" cy="252" r="2.2" fill="#F6F1E7" opacity="0.7" />
              <circle cx="76" cy="248" r="1.6" fill="#C8A24A" opacity="0.75" />
              <circle cx="158" cy="226" r="1.8" fill="#C8A24A" opacity="0.62" />
              <circle cx="38" cy="288" r="1.5" fill="#F6F1E7" opacity="0.52" />
            </g>

            {/* Subtle falling sparkles drifting from the gift pile */}
            <g fill="#C8A24A">
              <path
                className="sparkle-drop"
                d="M196 290l1.6 4.2 4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6 4.2-1.6 1.6-4.2Z"
              />
              <path
                className="sparkle-drop sparkle-drop-delay-1"
                fill="#F6F1E7"
                d="M242 296l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3 1.3-3.4Z"
              />
              <circle
                className="sparkle-drop sparkle-drop-delay-2"
                cx="220"
                cy="302"
                r="2"
              />
            </g>

            {/* === GIFT SACK + 6 WRAPPED GIFT BOXES STACKED IN THE BACK === */}
            <g>
              {/* Overflowing berry gift sack */}
              <g transform="translate(154, 152) rotate(-10)">
                <ellipse cx="28" cy="40" rx="28" ry="30" fill="#7B273A" stroke="#0F2A22" strokeWidth="1.4" />
                <path d="M16 14l12-13 12 13Z" fill="#7B273A" />
                <path d="M16 15c5 3.5 19 3.5 24 0" stroke="#C8A24A" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M28 16l-7 9m7-9 7 9" stroke="#C8A24A" strokeWidth="1.6" strokeLinecap="round" />
              </g>

              {/* Box 1: Tall cream box with berry ribbon */}
              <g transform="translate(184, 118) rotate(-6)">
                <rect x="0" y="0" width="42" height="58" rx="4" fill="#F6F1E7" stroke="#0F2A22" strokeWidth="1.2" />
                <rect x="17" y="0" width="8" height="58" fill="#7B273A" />
                <rect x="0" y="24" width="42" height="7" fill="#7B273A" />
                <path d="M21 0c-7-10-16-7-13-1 1 3 6 3 13 1Zm0 0c7-10 16-7 13-1-1 3-6 3-13 1Z" fill="#7B273A" />
              </g>

              {/* Box 2: Medium evergreen box with gold ribbon */}
              <g transform="translate(222, 134) rotate(8)">
                <rect x="0" y="0" width="40" height="46" rx="4" fill="#0F2A22" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="16" y="0" width="8" height="46" fill="#C8A24A" />
                <rect x="0" y="19" width="40" height="7" fill="#C8A24A" />
                <path d="M20 0c-6-9-14-6-12-1 1 3 6 3 12 1Zm0 0c6-9 14-6 12-1-1 3-6 3-12 1Z" fill="#C8A24A" />
              </g>

              {/* Box 3: Square gold box with cream ribbon & berry bow */}
              <g transform="translate(174, 168) rotate(-4)">
                <rect x="0" y="0" width="38" height="38" rx="4" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.2" />
                <rect x="16" y="0" width="6" height="38" fill="#F6F1E7" />
                <rect x="0" y="16" width="38" height="6" fill="#F6F1E7" />
                <circle cx="19" cy="0" r="3.4" fill="#7B273A" />
              </g>

              {/* Box 4: Wide berry box with gold ribbon */}
              <g transform="translate(208, 174) rotate(3)">
                <rect x="0" y="0" width="52" height="36" rx="4" fill="#7B273A" stroke="#C8A24A" strokeWidth="1.3" />
                <rect x="22" y="0" width="8" height="36" fill="#C8A24A" />
                <rect x="0" y="15" width="52" height="6" fill="#C8A24A" />
                <path d="M26 0c-6-8-14-6-12-1 1 2.5 5.5 2.5 12 1Zm0 0c6-8 14-6 12-1-1 2.5-5.5 2.5-12 1Z" fill="#F6F1E7" />
              </g>

              {/* Box 5: Small cream box perched on top */}
              <g transform="translate(204, 102) rotate(12)">
                <rect x="0" y="0" width="26" height="24" rx="3" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1.1" />
                <rect x="10.5" y="0" width="5" height="24" fill="#C8A24A" />
                <rect x="0" y="9.5" width="26" height="5" fill="#C8A24A" />
                <circle cx="13" cy="0" r="2.6" fill="#7B273A" />
              </g>

              {/* Box 6: Petite gold box tucked front-left of Santa */}
              <g transform="translate(254, 166) rotate(11)">
                <rect x="0" y="0" width="30" height="32" rx="3.5" fill="#C8A24A" stroke="#0F2A22" strokeWidth="1.1" />
                <rect x="12" y="0" width="6" height="32" fill="#7B273A" />
                <rect x="0" y="13" width="30" height="6" fill="#7B273A" />
                <path d="M15 0c-5-7-11-5-9-1 1 2 4 2 9 1Zm0 0c5-7 11-5 9-1-1 2-4 2-9 1Z" fill="#7B273A" />
              </g>
            </g>

            {/* === SANTA CLAUS (front seat, waving arm, white beard, berry coat & hat) === */}
            <g transform="translate(284, 86)">
              {/* Raised waving right arm */}
              <path
                d="M72 86c14-14 23-29 28-44"
                stroke="#7B273A"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <circle cx="100" cy="42" r="8" fill="#F6F1E7" />
              <circle cx="106" cy="34" r="7" fill="#7B273A" stroke="#F6F1E7" strokeWidth="1.2" />
              <circle cx="99.5" cy="36" r="3" fill="#7B273A" stroke="#F6F1E7" strokeWidth="1" />

              {/* Left arm extending forward toward reins */}
              <path
                d="M68 92c16 6 26 14 30 22"
                stroke="#7B273A"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <circle cx="98" cy="114" r="6" fill="#F6F1E7" />

              {/* Berry coat torso */}
              <path
                d="M16 128c0-28 14-48 34-48s34 20 34 48H16Z"
                fill="#7B273A"
              />
              {/* Cream fur center trim */}
              <rect x="44" y="82" width="12" height="46" rx="4" fill="#F6F1E7" />
              {/* Belt + gold buckle */}
              <rect x="18" y="106" width="64" height="9" rx="3" fill="#0F2A22" />
              <rect x="42" y="103.5" width="16" height="14" rx="2.5" fill="none" stroke="#C8A24A" strokeWidth="3" />

              {/* Head */}
              <circle cx="50" cy="57" r="20" fill="#F6F1E7" />
              {/* Rosy cheek accents */}
              <circle cx="41" cy="60" r="3" fill="#7B273A" fillOpacity="0.22" />
              <circle cx="59" cy="60" r="3" fill="#7B273A" fillOpacity="0.22" />
              {/* Eyes */}
              <circle cx="43.5" cy="52" r="2.1" fill="#0F2A22" />
              <circle cx="56.5" cy="52" r="2.1" fill="#0F2A22" />
              {/* Full white beard */}
              <path
                d="M29 59c-2 18 9 34 21 36 12-2 23-18 21-36-5 6-12 7-21 7s-16-1-21-7Z"
                fill="#F6F1E7"
                stroke="#E3D9C5"
                strokeWidth="1.1"
              />
              {/* Sculpted mustache */}
              <path
                d="M36 60c4-4 10-4 14 0 4-4 10-4 14 0-5 5-10 5-14 2-4 3-9 3-14-2Z"
                fill="#EFE8DA"
              />
              {/* Nose */}
              <circle cx="50" cy="56.5" r="3.2" fill="#C8A24A" fillOpacity="0.52" />

              {/* Berry Santa hat with cream fur brim & pom-pom */}
              <path
                d="M27 44C30 18 52 7 78 15c8 2.6 13 9 11 18-6-5.5-12-8.5-18.5-7.5-6 1-10.5 8.5-12.5 18.5H27Z"
                fill="#7B273A"
              />
              <circle cx="90" cy="34" r="7" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1" />
              <rect x="23" y="38" width="54" height="11.5" rx="5.75" fill="#F6F1E7" stroke="#C8A24A" strokeWidth="1" />
            </g>

            {/* === ORNATE SLEIGH VEHICLE === */}
            <g>
              {/* Dark interior seat backing behind gifts & Santa */}
              <path
                d="M150 206h240c-6 36-26 62-64 62H186c-24 0-34-26-36-62Z"
                fill="#0F2A22"
                fillOpacity="0.5"
              />
              {/* Main berry sleigh hull */}
              <path
                d="M142 198c4 46 26 80 72 80h132c38 0 60-24 68-54 4-14 14-21 24-18-6 28-24 88-90 88H190c-44 0-60-42-48-96Z"
                fill="#7B273A"
                stroke="#C8A24A"
                strokeWidth="2.6"
              />
              {/* Cream scrolled upper rim */}
              <path
                d="M138 196h24c6 28 22 44 54 44h128c25 0 42-13 52-30 4-7 11-11 18-8 5 2 6 8 4 14"
                stroke="#F6F1E7"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              {/* Decorative gold scroll flourish on hull side */}
              <path
                d="M196 264c18-11 40-11 58 0s40 11 58 0c12-7 22-7 30-1"
                stroke="#C8A24A"
                strokeWidth="2.1"
                strokeLinecap="round"
                fill="none"
              />
              {/* Vertical runner struts */}
              <path
                d="M204 290v24M288 290v24M362 286v28"
                stroke="#C8A24A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Curved gold runner */}
              <path
                d="M136 314h248c32 0 52-15 60-40 3-10-2-18-10-18-7 0-12 6-10 13"
                stroke="#C8A24A"
                strokeWidth="6.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <path
                d="M150 312h226c24 0 40-10 47-25"
                stroke="#F6F1E7"
                strokeOpacity="0.48"
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* === HARNESS LINES === */}
            <path
              d="M382 200C424 206 462 204 510 198L912 184"
              stroke="#C8A24A"
              strokeWidth="1.7"
              strokeOpacity="0.9"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M424 236C456 234 484 228 524 220L902 206"
              stroke="#C8A24A"
              strokeWidth="1.15"
              strokeOpacity="0.6"
              strokeDasharray="4 4"
              strokeLinecap="round"
              fill="none"
            />

            {/* === 5 LEAPING REINDEER IN A ROW === */}
            <g>
              {[
                { x: 468, y: 178 },
                { x: 562, y: 168 },
                { x: 656, y: 174 },
                { x: 750, y: 162 },
                { x: 844, y: 156 },
              ].map((deer, idx) => {
                const isLead = idx === 4;
                return (
                  <g key={idx} transform={`translate(${deer.x}, ${deer.y}) scale(1.62)`}>
                    {/* Cream leaping reindeer silhouette */}
                    <path
                      d="M3 24c3.4-4.8 8.6-7 15.2-7h6.6l4.4-5.6 3.3 1.2-1.7 6 2.8 1.5-2.2 2.5-3.6-.7-1.9 3.7 3.4 7.8-2.2.9-5-6.9-7.1.2-6.5 6.1-2-1.5 5.2-5.9-6.6 3.5-1.5-1.8L9.5 24H3Z"
                      fill="#F6F1E7"
                    />
                    {/* Gold collar band */}
                    <path
                      d="M23.5 18.2l3.8 2.8"
                      stroke="#7B273A"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                    {/* Branched gold antlers */}
                    <path
                      d="M30.5 11.4l-1.2-5.6m0 0-2.4-2.3m2.4 2.3 2.4-2.3m1.7 7.3 1.8-4.7"
                      stroke="#C8A24A"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    {/* Lead reindeer: small gold bell + berry nose */}
                    {isLead ? (
                      <>
                        <circle cx="28" cy="22.8" r="1.8" fill="#C8A24A" stroke="#0F2A22" strokeWidth="0.4" />
                        <circle cx="35.3" cy="20.6" r="1.85" fill="#7B273A" />
                      </>
                    ) : (
                      <circle cx="27.2" cy="22.2" r="1.15" fill="#C8A24A" />
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
