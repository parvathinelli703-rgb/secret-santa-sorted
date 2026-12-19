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
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-20">
      {/* HERO */}
      <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="animate-fade-up space-y-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-evergreen-soft/80 px-4 py-1.5 text-xs font-medium text-gold-soft">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Winter 2026 Edition · Privacy-first gift exchange</span>
          </div>

          <h1 className="font-display text-5xl font-medium leading-[1.04] tracking-tight text-cream sm:text-6xl lg:text-[4.25rem]">
            Gift exchanges,
            <br />
            quietly <em className="italic text-gold">sorted.</em>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
            One unbroken cycle. Zero self-draws. Forbidden pairs honoured. Guests join with a
            single link and no account — and nobody, not even you as the organiser, can peek at
            anyone else&apos;s match.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button size="lg" onClick={() => onNavigate('/create')}>
              <span>Host an exchange</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="outline-light"
              onClick={() => onNavigate('/dashboard')}
            >
              Open organiser dashboard
            </Button>
          </div>

          {/* Inline invite-code entry */}
          <form
            onSubmit={handleJoinSubmit}
            className="max-w-md space-y-2 border-t border-cream/12 pt-6"
          >
            <label
              htmlFor="landing-invite"
              className="block text-xs font-medium uppercase tracking-[0.16em] text-cream/65"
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
                className="w-full rounded-full border border-cream/20 bg-evergreen-soft px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
              />
              <Button type="submit" variant="outline-light" size="sm" className="shrink-0 px-5">
                Join
              </Button>
            </div>
            {inviteError && <ErrorBanner message={inviteError} />}
          </form>
        </div>

        {/* Stationery Preview Card */}
        <div className="lg:col-span-5">
          <div className="foil-frame relative mx-auto max-w-md rounded-3xl border border-gold/40 bg-cream p-8 text-evergreen shadow-editorial sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[20px] border border-gold/30"
            />
            <div className="relative z-10 space-y-7">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                <span>Sample Invitation</span>
                <span>INR · ₹1,500</span>
              </div>

              <div className="space-y-2">
                <p className="font-display text-3xl font-medium leading-tight tracking-tight text-evergreen sm:text-4xl">
                  Winter Solstice
                  <br />
                  Gift Swap
                </p>
                <p className="text-sm text-evergreen/70">Thursday, 25 December · 8 friends</p>
              </div>

              <div className="flex items-center gap-4 border-y border-evergreen/10 py-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-berry text-cream shadow-sm">
                  <svg
                    width="20"
                    height="20"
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
                  Your private match stays sealed behind a 256-bit personal link until the moment
                  you tap to flip the card.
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

      {/* HERO TWILIGHT SLEIGH PANORAMA */}
      <div className="mt-12 overflow-hidden rounded-3xl border border-gold/25 shadow-editorial sm:mt-16">
        <SantaSleighScene />
      </div>

      {/* THREE STEPS */}
      <section className="mt-20 border-t border-cream/12 pt-16 sm:mt-24">
        <div className="mb-12 max-w-xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            How it works
          </p>
          <h2 className="font-display text-3xl font-medium tracking-tight text-cream sm:text-4xl">
            Three calm steps from invite to unwrap.
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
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
        </div>
      </section>

      {/* PRIVACY / ENGINEERING PILLARS */}
      <section className="mt-20 grid gap-6 md:grid-cols-3">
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
              Every invite generates a 256-bit random token. Only its SHA-256 hash is stored in
              DynamoDB.
            </p>
          </div>
        </div>

        <div className="flex gap-4 rounded-2xl border border-cream/10 bg-evergreen-ink/40 p-6">
          <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-cream">Graceful dropouts</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-cream/70">
              If someone leaves after the draw, we splice A → B → C into A → C and repair swaps
              without disturbing everyone else.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
