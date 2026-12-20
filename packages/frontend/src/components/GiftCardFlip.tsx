import { Lock, Sparkles } from 'lucide-react';
import { formatInr } from '../lib/format';
import { CardRibbonCorner } from './ui';

interface GiftCardFlipProps {
  groupName: string;
  budgetInr: number;
  flipped: boolean;
  loading?: boolean;
  recipient?: {
    name: string;
    wishlist: string;
  };
  onFlip: () => void;
}

/**
 * Tactile 3D gift-card envelope that flips to reveal the caller's match.
 * Designed as refined letterpress stationery — no cartoon clipart.
 */
export function GiftCardFlip({
  groupName,
  budgetInr,
  flipped,
  loading = false,
  recipient,
  onFlip,
}: GiftCardFlipProps) {
  return (
    <div className="flip-stage mx-auto w-full max-w-lg">
      <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
        {/* FRONT: Sealed cream & gold-foil card */}
        <button
          type="button"
          onClick={onFlip}
          disabled={loading || flipped}
          aria-label={flipped ? 'Gift card revealed' : 'Tap to break the seal and reveal your match'}
          className="flip-face foil-frame card-ornament group flex w-full flex-col items-center justify-between border border-gold/45 bg-cream p-8 text-center text-evergreen transition-transform hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-default sm:p-10"
        >
          <CardRibbonCorner />
          {/* Satin cross-ribbon that unwraps smoothly when flipped */}
          <div
            aria-hidden="true"
            className="ribbon-unwrap-band ribbon-unwrap-band-x pointer-events-none absolute inset-x-0 top-1/2 z-0 h-5 -translate-y-1/2 bg-berry/90 shadow-sm"
          >
            <div className="h-full w-full border-y border-gold/70" />
          </div>
          <div
            aria-hidden="true"
            className="ribbon-unwrap-band ribbon-unwrap-band-y pointer-events-none absolute inset-y-0 left-1/2 z-0 w-5 -translate-x-1/2 bg-berry/90 shadow-sm"
          >
            <div className="h-full w-full border-x border-gold/70" />
          </div>
          {/* Thin inner foil frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-[18px] border border-gold/35"
          />

          <div className="relative z-10 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
            <span>{groupName}</span>
          </div>

          {/* Geometric wax seal */}
          <div className="relative z-10 my-6 flex flex-col items-center gap-5">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-berry shadow-lg transition-transform duration-500 group-hover:scale-105">
              <div className="absolute inset-1.5 rounded-full border border-gold/60" />
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="text-cream"
              >
                <path
                  d="M18 3L20.8 15.2L33 18L20.8 20.8L18 33L15.2 20.8L3 18L15.2 15.2L18 3Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <circle cx="18" cy="18" r="2.2" fill="#C8A24A" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
                For your eyes <em className="italic">only</em>
              </h2>
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-evergreen/75">
                {loading
                  ? 'Breaking the seal…'
                  : 'Tap anywhere on this card to reveal who you are gifting this winter.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 inline-flex items-center gap-2 rounded-full border border-evergreen/15 bg-cream-soft px-4 py-2 text-xs font-medium text-evergreen">
            <Lock className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            <span>
              {loading ? 'Unlocking privately…' : 'Private single-use seal · Tap to open'}
            </span>
          </div>
        </button>

        {/* BACK: Revealed recipient */}
        <div
          aria-live="polite"
          className="flip-face flip-back foil-frame card-ornament flex w-full flex-col justify-between border border-gold/55 bg-cream p-8 text-evergreen sm:p-10"
        >
          <CardRibbonCorner />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-[18px] border border-gold/30"
          />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              You are gifting
            </span>
            <span className="rounded-full bg-evergreen px-3 py-1 text-xs font-medium text-cream">
              Up to {formatInr(budgetInr)}
            </span>
          </div>

          <div className="relative z-10 my-7 text-center">
            <p className="font-display text-5xl font-medium tracking-tight text-evergreen sm:text-6xl">
              {recipient?.name ?? '—'}
            </p>
            <div className="mx-auto mt-5 h-px w-16 bg-gold/60" />
          </div>

          <div className="relative z-10 rounded-2xl border border-evergreen/10 bg-cream-soft/85 p-5 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-berry">
              Their private wishlist
            </p>
            {recipient?.wishlist?.trim() ? (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-evergreen/90 sm:text-[15px]">
                {recipient.wishlist}
              </p>
            ) : (
              <p className="mt-2 text-sm italic leading-relaxed text-evergreen/65">
                They haven&apos;t added a wishlist yet. Check back before the exchange — any
                update they save will appear right here automatically.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
