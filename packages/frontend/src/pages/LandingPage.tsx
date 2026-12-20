import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button, ErrorBanner } from '../components/ui';
import { SantaSleighScene } from '../components/illustrations';

export function LandingPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [inviteInput, setInviteInput] = useState('');
  const [inviteError, setInviteError] = useState('');

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inviteInput.trim();
    if (!trimmed) {
      setInviteError('Paste your invite link or 8-character code.');
      return;
    }
    setInviteError('');
    const match = trimmed.match(/\/join\/([^/?#]+)/i);
    const code = match ? match[1] : trimmed;
    onNavigate(`/join/${encodeURIComponent(code.toUpperCase())}`);
  };

  return (
    <div>
      {/* =================================================================== */}
      {/* FULL-VIEWPORT TWILIGHT HERO (above the fold, no scrolling needed)   */}
      {/* =================================================================== */}
      <section
        className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip overflow-y-hidden pb-16 pt-24 sm:pb-20 sm:pt-28"
        style={{
          background:
            'linear-gradient(180deg, #0F2A22 0%, #133B34 38%, #1C5148 68%, #286459 88%, #347266 100%)',
        }}
      >
        {/* Warm horizon glow behind the sleigh & crescent moon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 72% 40%, rgba(246, 241, 231, 0.14) 0%, rgba(200, 162, 74, 0.10) 24%, transparent 56%), radial-gradient(circle at 50% 96%, rgba(200, 162, 74, 0.16) 0%, transparent 45%)',
          }}
        />

        {/* Twilight stars & crescent moon backdrop */}
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        >
          <defs>
            <radialGradient id="hero-moon-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F6F1E7" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#F6F1E7" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#F6F1E7" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Softly glowing crescent moon positioned upper-right, never covered by text or sleigh */}
          <circle cx="1180" cy="186" r="138" fill="url(#hero-moon-glow)" />
          <path
            d="M1191 138a44 44 0 1 0 26 77 36 36 0 0 1-26-77Z"
            fill="#F6F1E7"
            fillOpacity="0.95"
          />

          {/* Pinpoint stars */}
          <g fill="#F6F1E7">
            <circle cx="120" cy="138" r="1.8" opacity="0.62" />
            <circle cx="268" cy="112" r="1.4" opacity="0.48" />
            <circle cx="430" cy="154" r="1.6" opacity="0.54" />
            <circle cx="578" cy="108" r="2" opacity="0.68" />
            <circle cx="712" cy="178" r="1.5" opacity="0.5" />
            <circle cx="848" cy="118" r="1.8" opacity="0.64" />
            <circle cx="964" cy="166" r="1.5" opacity="0.56" />
            <circle cx="1058" cy="102" r="1.4" opacity="0.52" />
            <circle cx="1312" cy="144" r="1.8" opacity="0.6" />
            <circle cx="1364" cy="264" r="1.4" opacity="0.45" />
            <circle cx="86" cy="340" r="1.5" opacity="0.38" />
            <circle cx="642" cy="296" r="1.3" opacity="0.42" />
            <circle cx="924" cy="316" r="1.4" opacity="0.4" />
            <circle cx="1276" cy="352" r="1.3" opacity="0.42" />
          </g>

          {/* Subtle gold 4-point sparkle stars */}
          <g fill="#C8A24A">
            <path d="M510 198l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5 2.5-7Z" opacity="0.72" />
            <path d="M908 142l2.2 6 6 2.2-6 2.2-2.2 6-2.2-6-6-2.2 6-2.2 2.2-6Z" opacity="0.82" />
            <path d="M1308 242l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2 2-5.4Z" opacity="0.74" />
            <path d="M776 246l1.7 4.6 4.6 1.7-4.6 1.7-1.7 4.6-1.7-4.6-4.6-1.7 4.6-1.7 1.7-4.6Z" opacity="0.62" />
          </g>
        </svg>

        {/* Main hero composition: on mobile scene on top & text below; on desktop text left & large scene right (>=55% width) */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-4 lg:px-10">
          {/* LEFT on desktop (order-2 on mobile): Headline, CTAs, Invite-code input */}
          <div className="order-2 w-full max-w-xl animate-fade-up space-y-5 lg:order-1 lg:w-[36%] lg:max-w-[495px] lg:shrink-0 lg:space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-evergreen/65 px-3.5 py-1.5 text-[11px] font-medium text-gold-soft backdrop-blur-sm sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Winter 2026 Edition · Privacy-first gift exchange</span>
            </div>

            <h1 className="font-display text-4xl font-medium leading-[1.03] tracking-tight text-cream sm:text-5xl lg:text-[3.85rem] xl:text-[4.35rem]">
              Gift exchanges,
              <br />
              quietly <em className="italic text-gold">sorted.</em>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-cream/90 sm:text-base">
              One unbroken cycle. Zero self-draws. Guests join with a link and no account — and
              not even the organiser can peek.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button size="lg" onClick={() => onNavigate('/create')} className="whitespace-nowrap px-6 shadow-card">
                <span>Host an exchange</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                size="lg"
                variant="outline-light"
                onClick={() => onNavigate('/dashboard')}
                className="whitespace-nowrap border-cream/40 bg-evergreen/45 px-6 backdrop-blur-sm hover:bg-evergreen/75"
              >
                Open organiser dashboard
              </Button>
            </div>

            {/* Invite-code entry directly under CTA buttons */}
            <form
              onSubmit={handleJoinSubmit}
              className="max-w-md space-y-2 border-t border-cream/20 pt-4 sm:pt-5"
            >
              <label
                htmlFor="landing-invite"
                className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/80"
              >
                Have an invite link or code?
              </label>
              <div className="flex gap-2">
                <input
                  id="landing-invite"
                  type="text"
                  value={inviteInput}
                  onChange={(e) => {
                    setInviteInput(e.target.value);
                    if (inviteError) setInviteError('');
                  }}
                  placeholder="e.g. SNOW2026"
                  className="w-full rounded-full border border-cream/30 bg-evergreen/60 px-4 py-2.5 text-sm text-cream placeholder:text-cream/55 backdrop-blur-sm focus:border-gold focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="outline-light"
                  size="sm"
                  className="shrink-0 border-cream/40 bg-evergreen/55 px-5 backdrop-blur-sm"
                >
                  Join
                </Button>
              </div>
              {inviteError && <ErrorBanner message={inviteError} />}
            </form>
          </div>

          {/* RIGHT on desktop (order-1 on mobile): Large animated Santa-on-sleigh visual (~60%+ of desktop viewport) */}
          <div className="order-1 w-full lg:order-2 lg:min-w-0 lg:flex-1 lg:w-[60%]">
            <SantaSleighScene className="mx-auto w-full max-w-[920px]" />
          </div>
        </div>

        {/* Soft snow ground & layered pine ridge silhouettes anchoring the horizon */}
        <svg
          viewBox="0 0 1440 148"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full select-none sm:h-28"
        >
          {/* Soft distant twilight snow hill */}
          <path
            d="M0 90 Q240 50 510 78 T1040 66 T1440 84 V148 H0 V90 Z"
            fill="#1B4A41"
            fillOpacity="0.9"
          />
          {/* Subtle snow rim along distant hill */}
          <path
            d="M0 90 Q240 50 510 78 T1040 66 T1440 84"
            stroke="#F6F1E7"
            strokeOpacity="0.22"
            strokeWidth="2.5"
            fill="none"
          />
          {/* Mid-ground layered pine silhouettes */}
          <g fill="#123128" fillOpacity="0.94">
            {[56, 174, 308, 456, 616, 768, 928, 1076, 1226, 1368].map((x, i) => {
              const h = i % 3 === 0 ? 78 : i % 2 === 0 ? 60 : 50;
              const y = 148 - h;
              return (
                <path
                  key={x}
                  transform={`translate(${x}, ${y})`}
                  d={`M0 0 L-13 ${h * 0.34} H-6 L-20 ${h * 0.68} H-10 L-26 ${h} H26 L10 ${h * 0.68} H20 L6 ${h * 0.34} H13 Z`}
                />
              );
            })}
          </g>
          {/* Soft frosted snow ground drift blending smoothly into evergreen footer */}
          <path
            d="M0 116 Q210 92 460 112 T960 104 T1440 114 V148 H0 Z"
            fill="#EFE8DA"
            fillOpacity="0.16"
          />
          <path
            d="M0 148 V116 Q210 92 460 112 T960 104 T1440 114"
            stroke="#F6F1E7"
            strokeOpacity="0.34"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0 148 V124 Q260 106 540 122 T1060 116 T1440 124 V148 H0 Z"
            fill="#0F2A22"
          />
        </svg>
      </section>
    </div>
  );
}
