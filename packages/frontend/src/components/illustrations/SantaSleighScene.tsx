/**
 * Editorial twilight winter panorama featuring a curved sleigh with Santa
 * silhouette, 5 leaping reindeer in a single harness line, delicate stars,
 * a crescent moon, and layered pine ridge silhouettes.
 * Decorative only (aria-hidden).
 */
export function SantaSleighScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
      className={`block h-auto w-full select-none ${className}`}
    >
      <defs>
        <linearGradient id="sss-sky" x1="0" y1="0" x2="0" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A1E18" />
          <stop offset="68%" stopColor="#0F2A22" />
          <stop offset="100%" stopColor="#173B30" />
        </linearGradient>
        <radialGradient id="sss-moon-glow" cx="655" cy="54" r="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sss-trail" x1="40" y1="86" x2="290" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C8A24A" stopOpacity="0" />
          <stop offset="100%" stopColor="#C8A24A" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Twilight sky backdrop */}
      <rect width="800" height="220" rx="24" fill="url(#sss-sky)" />
      <circle cx="655" cy="54" r="68" fill="url(#sss-moon-glow)" />

      {/* Minimal crescent moon */}
      <path
        d="M663 32a23 23 0 1 0 14 40 19 19 0 0 1-14-40Z"
        fill="#F6F1E7"
        fillOpacity="0.92"
      />

      {/* Quiet pinpoint stars */}
      <g fill="#F6F1E7">
        <circle cx="72" cy="36" r="1.3" opacity="0.65" />
        <circle cx="144" cy="24" r="1" opacity="0.45" />
        <circle cx="238" cy="32" r="1.2" opacity="0.55" />
        <circle cx="332" cy="22" r="1.4" opacity="0.6" />
        <circle cx="426" cy="30" r="1" opacity="0.42" />
        <circle cx="518" cy="24" r="1.3" opacity="0.62" />
        <circle cx="584" cy="40" r="1" opacity="0.45" />
        <circle cx="726" cy="38" r="1.2" opacity="0.55" />
        <circle cx="752" cy="78" r="0.9" opacity="0.4" />
        <circle cx="106" cy="116" r="1" opacity="0.38" />
        <circle cx="556" cy="108" r="1" opacity="0.35" />
      </g>
      <g fill="#C8A24A" opacity="0.8">
        <path d="M186 48l1.6 4.4L192 54l-4.4 1.6L186 60l-1.6-4.4L180 54l4.4-1.6L186 48Z" />
        <path d="M478 46l1.3 3.7L483 51l-3.7 1.3L478 56l-1.3-3.7L473 51l3.7-1.3L478 46Z" />
        <path d="M706 72l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2 1.2-3.3Z" />
      </g>

      {/* Gently floating sleigh + 5 reindeer silhouette group */}
      <g className="sleigh-float">
        {/* Delicate gold star-trail */}
        <path
          d="M52 104C118 96 184 90 250 86"
          stroke="url(#sss-trail)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />

        {/* Sleigh + Santa silhouette */}
        <g transform="translate(232, 62)">
          {/* Curved runner */}
          <path
            d="M2 38h52c8 0 13-4 14-10"
            stroke="#C8A24A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M14 38v-7M44 38v-7"
            stroke="#C8A24A"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Gift sack */}
          <circle cx="14" cy="18" r="7.5" fill="#7B273A" />
          {/* Sleigh body */}
          <path
            d="M4 18h10c3 7 8 10 17 10h16c4 0 8-3 10-8 2-4 5-5 8-3-1 6-6 14-14 14H14c-7 0-11-5-10-13Z"
            fill="#F6F1E7"
          />
          {/* Santa silhouette (coat, hat with subtle gold brim) */}
          <path
            d="M26 26c0-7 4-11 9-11s8 4 8 11H26Z"
            fill="#F6F1E7"
          />
          <circle cx="35" cy="11.5" r="3.6" fill="#F6F1E7" />
          <path
            d="M31.5 9.8l3.8-6.4 3.5 5.4c-1.8 1-5 1.4-7.3 1Z"
            fill="#7B273A"
          />
          <circle cx="35" cy="2.6" r="1.2" fill="#C8A24A" />
        </g>

        {/* Gold harness rein connecting sleigh to all 5 reindeer */}
        <path
          d="M292 84C318 82 346 80 384 78L572 78"
          stroke="#C8A24A"
          strokeWidth="1"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />

        {/* 5 sleek reindeer silhouettes in a row */}
        <g fill="#F6F1E7">
          {[0, 46, 92, 138, 184].map((offset, idx) => (
            <g
              key={offset}
              transform={`translate(${354 + offset}, ${idx % 2 === 0 ? 64 : 61})`}
            >
              {/* Body + leaping legs */}
              <path
                d="M4 21c3-4 8-6 14-6h6l4-5 3 1-1.5 5.5L32 18l-2 2.2-3.2-.6L25 23l3 7-2 .8-4.5-6.2-6.5.2-6 5.6-1.8-1.4 4.8-5.4-6 3.2-1.4-1.6L10 21H4Z"
              />
              {/* Delicate antlers */}
              <path
                d="M28 10l-1-5m0 0-2-2m2 2 2-2m1.5 6.5 1.5-4.2"
                stroke="#C8A24A"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              {/* Subtle berry nose on the lead reindeer */}
              {idx === 4 && <circle cx="32.2" cy="18.2" r="1.35" fill="#7B273A" />}
            </g>
          ))}
        </g>
      </g>

      {/* Distant rolling ridge */}
      <path
        d="M0 176Q140 152 290 170T600 162T800 172V220H0V176Z"
        fill="#173B30"
        fillOpacity="0.78"
      />

      {/* Mid-ground layered pine silhouettes */}
      <g fill="#0A1E18" fillOpacity="0.68">
        <path d="M26 220v-44l-14 20h28l-14-20Zm-16 14h32l-16-24-16 24Z" />
        <path d="M72 220v-32l-11 16h22l-11-16Zm-12 10h24l-12-18-12 18Z" />
        <path d="M168 220v-38l-12 18h24l-12-18Z" />
        <path d="M214 220v-28l-10 14h20l-10-14Z" />
        <path d="M358 220v-34l-11 16h22l-11-16Z" />
        <path d="M518 220v-36l-12 17h24l-12-17Z" />
        <path d="M622 220v-46l-15 21h30l-15-21Z" />
        <path d="M708 220v-36l-12 17h24l-12-17Z" />
        <path d="M760 220v-48l-16 22h32l-16-22Z" />
      </g>

      {/* Crisp foreground pine ridge silhouettes */}
      <path
        d="M0 220V196L18 168L30 184L44 156L62 186L80 174L96 196L114 166L134 198L158 188L178 162L198 194L224 180L248 200L272 174L292 198L322 186L342 162L364 196L392 184L418 200L444 176L468 198L498 172L520 198L548 166L572 194L602 180L624 198L652 160L676 192L704 170L726 194L748 158L772 190L790 174L800 188V220H0Z"
        fill="#0F2A22"
      />

      {/* Subtle gold horizon sheen */}
      <path
        d="M0 219H800"
        stroke="#C8A24A"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
    </svg>
  );
}
