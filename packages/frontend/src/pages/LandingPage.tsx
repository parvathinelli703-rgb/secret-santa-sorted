import { useState } from 'react';
import { ArrowRight, KeyRound, Lock, RefreshCw, Sparkles } from 'lucide-react';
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
        className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip overflow-y-hidden pb-14 pt-20 sm:pb-20 sm:pt-24"
        style={{
          background:
            'linear-gradient(180deg, #0F2A22 0%, #14372E 42%, #204F43 72%, #316A5C 91%, #3F7867 100%)',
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
          {/* Crescent moon positioned upper-right, never covered by text or sleigh */}
          <circle cx="1185" cy="170" r="92" fill="#F6F1E7" fillOpacity="0.1" />
          <path
            d="M1196 122a44 44 0 1 0 26 77 36 36 0 0 1-26-77Z"
            fill="#F6F1E7"
            fillOpacity="0.94"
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

        {/* Main hero composition: on mobile scene on top & text below; on desktop text left & large scene right */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-4 lg:px-12">
          {/* LEFT on desktop (order-2 on mobile): Headline, CTAs, Invite-code input */}
          <div className="order-2 w-full max-w-xl animate-fade-up space-y-5 lg:order-1 lg:w-[37%] lg:shrink-0 lg:space-y-6">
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

          {/* RIGHT on desktop (order-1 on mobile): Large animated Santa-on-sleigh visual (~58% of 1440px viewport) */}
          <div className="order-1 w-full lg:order-2 lg:min-w-0 lg:flex-1">
            <SantaSleighScene className="mx-auto w-full" />
          </div>
        </div>

        {/* Layered pine ridge silhouettes anchoring the horizon into #0F2A22 */}
        <svg
          viewBox="0 0 1440 130"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full select-none sm:h-28"
        >
          {/* Soft distant ridge */}
          <path
            d="M0 78Q220 42 460 66T960 56T1440 72V130H0V78Z"
            fill="#1D4A3E"
            fillOpacity="0.88"
          />
          {/* Mid-ground dark pines */}
          <g fill="#123128" fillOpacity="0.92">
            {[60, 180, 310, 460, 620, 770, 930, 1080, 1230, 1368].map((x, i) => {
              const h = i % 3 === 0 ? 74 : i % 2 === 0 ? 58 : 48;
              const y = 130 - h;
              return (
                <path
                  key={x}
                  transform={`translate(${x}, ${y})`}
                  d={`M0 0 L-13 ${h * 0.34} H-6 L-20 ${h * 0.68} H-10 L-26 ${h} H26 L10 ${h * 0.68} H20 L6 ${h * 0.34} H13 Z`}
                />
              );
            })}
          </g>
          {/* Seamless foreground ridge blending directly into page bg #0F2A22 */}
          <path
            d="M0 130V96Q240 78 520 94T1040 88T1440 98V130H0Z"
            fill="#0F2A22"
          />
        </svg>
      </section>

      {/* =================================================================== */}
      {/* BELOW THE FOLD: Sample invitation card + How it works + Privacy     */}
      {/* =================================================================== */}
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
        <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              How it works
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-cream sm:text-4xl">
              Three calm steps from invite to unwrap.
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-cream/75 sm:text-base">
              Built like thoughtful holiday stationery — no accounts for your guests, no
              spreadsheets, and a mathematically guaranteed single gift-exchange cycle.
            </p>
          </div>

          {/* Moved Sample Invitation Card below the hero */}
          <div className="lg:col-span-6">
            <div className="foil-frame relative mx-auto max-w-md rounded-3xl border border-gold/40 bg-cream p-8 text-evergreen shadow-editorial sm:p-9 lg:ml-auto lg:mr-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[20px] border border-gold/30"
              />
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                  <span>Sample Invitation</span>
                  <span>INR · ₹1,500</span>
                </div>

                <div className="space-y-2">
                  <p className="font-display text-3xl font-medium leading-tight tracking-tight text-evergreen">
                    Winter Solstice
                    <br />
                    Gift Swap
                  </p>
                  <p className="text-sm text-evergreen/70">Thursday, 25 December · 8 friends</p>
                </div>

                <div className="flex items-center gap-4 border-y border-evergreen/10 py-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-berry text-cream shadow-sm">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="text-xs leading-relaxed text-evergreen/80">
                    Your private match stays sealed behind a 256-bit personal link until the
                    moment you tap to flip the card.
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-evergreen/65">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                    Zero-peek guarantee
                  </span>
                  <span className="font-medium text-gold-deep">Single cycle</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Steps */}
        <section className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Set the rules',
              body: 'Name your exchange, set an INR budget, pick a date, and add any forbidden pairs (partners, roommates, siblings).',
            },
            {
              step: '02',
              title: 'Share one link',
              body: 'Participants join in seconds with no account required — just their name and a private wishlist only their Santa will see.',
            },
            {
              step: '03',
              title: 'Draw & reveal',
              body: 'Our backtracking engine forms a single closed cycle. Each person flips their personal sealed card to meet their match.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-cream/12 bg-evergreen-soft/75 p-7 transition hover:border-gold/35"
            >
              <span className="font-display text-2xl italic text-gold">{item.step}</span>
              <h3 className="mt-4 font-display text-2xl font-medium text-cream">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/75">{item.body}</p>
            </div>
          ))}
        </section>

        {/* Privacy & Engineering Pillars */}
        <section className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="flex gap-4 rounded-2xl border border-cream/10 bg-evergreen-ink/40 p-6">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-cream">Organiser stays blind</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
                Dashboard endpoints never query assignments, private wishlists, or participant
                tokens.
              </p>
            </div>
          </div>

          <div className="flex gap-4 rounded-2xl border border-cream/10 bg-evergreen-ink/40 p-6">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-cream">Hashed personal links</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
                Every invite generates a 256-bit random token. Only its SHA-256 hash is stored
                in DynamoDB.
              </p>
            </div>
          </div>

          <div className="flex gap-4 rounded-2xl border border-cream/10 bg-evergreen-ink/40 p-6">
            <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-cream">Graceful dropouts</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
                If someone leaves after the draw, we splice A → B → C into A → C and repair
                swaps without disturbing everyone else.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
