import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, ArrowLeft } from 'lucide-react';
import type { ParticipantStateResponse } from '@sss/shared';
import { api } from '../lib/api';
import { formatExchangeDate, formatInr } from '../lib/format';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { GiftCardFlip } from '../components/GiftCardFlip';
import { CardPageSkeleton } from '../components/Skeleton';
import { CardRibbonCorner, Button, ErrorBanner } from '../components/ui';
import { GiftStack, PeekingSanta, Snowman } from '../components/illustrations';

export function RevealPage({
  token,
  onNavigate,
}: {
  token: string;
  onNavigate: (path: string) => void;
}) {
  const [state, setState] = useState<ParticipantStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [flipped, setFlipped] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(false);
  const [recipient, setRecipient] = useState<{ name: string; wishlist: string } | undefined>();

  const [wishlist, setWishlist] = useState('');
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [savedWishlist, setSavedWishlist] = useState(false);

  const loadState = useCallback(async () => {
    setError('');
    try {
      const res = await api.getParticipantState(token);
      setState(res);
      setWishlist(res.wishlist);
      if (res.hasRevealed && res.recipient) {
        setRecipient(res.recipient);
        setFlipped(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open your reveal card.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleFlip = async () => {
    if (flipped || revealing) return;
    setRevealing(true);
    setError('');
    try {
      const res = await api.revealAssignment(token);
      setRecipient(res.recipient);
      setFlipped(true);
      if (res.firstReveal) {
        setConfettiTrigger(true);
      }
      setState((prev) =>
        prev ? { ...prev, hasRevealed: true, revealedAt: res.revealedAt, recipient: res.recipient } : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reveal your match.');
    } finally {
      setRevealing(false);
    }
  };

  const handleAckNotification = async () => {
    try {
      await api.ackNotification(token);
      setState((prev) => (prev ? { ...prev, notificationNote: undefined } : prev));
    } catch {
      // non-fatal
    }
  };

  const handleSaveWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWishlist(true);
    setSavedWishlist(false);
    try {
      await api.updateWishlist(token, wishlist);
      setSavedWishlist(true);
      window.setTimeout(() => setSavedWishlist(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update wishlist.');
    } finally {
      setSavingWishlist(false);
    }
  };

  if (loading) {
    return (
      <div className="px-5 py-14 sm:py-20">
        <CardPageSkeleton />
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="mx-auto max-w-lg px-5 py-16 text-center">
        <div className="card-ornament rounded-[22px] border border-gold/30 bg-evergreen-soft/85 p-10">
          <Snowman className="mx-auto mb-3 h-16 w-16" />
          <h1 className="font-display text-3xl font-medium text-cream">Link not recognised</h1>
          <p className="mt-3 text-sm text-cream/75">{error}</p>
          <Button className="mt-7" variant="outline-light" onClick={() => onNavigate('/')}>
            Return home
          </Button>
        </div>
      </div>
    );
  }

  if (!state) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:py-16">
      <ConfettiBurst trigger={confettiTrigger} />

      <div className="flex flex-col items-center gap-3 text-center">
        <button
          type="button"
          onClick={() => onNavigate(`/waiting/${encodeURIComponent(token)}`)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cream/70 transition hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to waiting room</span>
        </button>

        <h1 className="font-display text-3xl font-medium tracking-tight text-cream sm:text-5xl">
          Hello, <em className="italic text-gold">{state.name}</em>
        </h1>
        <p className="text-sm text-cream/75">
          {state.group.name} · {formatInr(state.group.budgetInr)} ·{' '}
          {formatExchangeDate(state.group.exchangeDate)}
        </p>
      </div>

      {/* Private dropout update banner (only visible to affected caller) */}
      {state.notificationNote && (
        <div
          role="status"
          className="mx-auto flex max-w-lg flex-col gap-3 rounded-2xl border border-gold/45 bg-evergreen-soft p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-cream/90 sm:text-sm">
              {state.notificationNote}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline-light"
            onClick={handleAckNotification}
            className="shrink-0 self-start sm:self-center"
          >
            Got it
          </Button>
        </div>
      )}

      {error && (
        <div className="mx-auto max-w-lg">
          <ErrorBanner message={error} />
        </div>
      )}

      {state.status === 'DROPPED' ? (
        <div className="mx-auto max-w-lg rounded-3xl border border-cream/15 bg-evergreen-soft p-8 text-center text-sm text-cream/80">
          You&apos;ve been removed from this exchange. Please reach out to your organiser if
          you need help.
        </div>
      ) : state.group.status !== 'DRAWN' ? (
        <div className="card-ornament mx-auto max-w-lg rounded-[22px] border border-gold/30 bg-evergreen-soft p-8 text-center">
          <GiftStack className="mx-auto mb-3 h-24 w-28" />
          <p className="font-display text-2xl text-cream">Not quite yet</p>
          <p className="mt-2 text-sm text-cream/75">
            Your organiser hasn&apos;t run the draw yet. Head back to the waiting room to
            update your wishlist.
          </p>
          <Button
            className="mt-6"
            variant="gold"
            onClick={() => onNavigate(`/waiting/${encodeURIComponent(token)}`)}
          >
            Open waiting room
          </Button>
        </div>
      ) : (
        <div className="relative mx-auto w-full max-w-2xl py-4">
          {/* Decorative stacked gifts nestled behind the flip card */}
          <GiftStack className="pointer-events-none absolute -bottom-10 -left-6 z-0 h-36 w-40 opacity-35 sm:-left-12 sm:h-48 sm:w-52 sm:opacity-45" />
          <GiftStack className="pointer-events-none absolute -bottom-10 -right-6 z-0 hidden h-36 w-40 -scale-x-100 opacity-30 sm:-right-12 sm:block sm:h-44 sm:w-48 sm:opacity-40" />
          <div className="relative z-10 mx-auto max-w-lg">
            {/* Small Santa "thatha" peeking playfully from the top-right corner */}
            <PeekingSanta className="pointer-events-none absolute -top-11 right-5 z-20 h-16 w-20 drop-shadow-md sm:-top-12 sm:right-7 sm:h-[72px] sm:w-[88px]" />
            <GiftCardFlip
              groupName={state.group.name}
              budgetInr={state.group.budgetInr}
              flipped={flipped}
              loading={revealing}
              recipient={recipient}
              onFlip={handleFlip}
            />
          </div>
        </div>
      )}

      {/* Keep own wishlist fresh for whoever drew this caller */}
      {state.status === 'ACTIVE' && (
        <form
          onSubmit={handleSaveWishlist}
          className="card-ornament mx-auto max-w-lg space-y-3 rounded-[22px] border border-gold/25 bg-evergreen-soft/75 p-6"
        >
          <CardRibbonCorner className="opacity-65" />
          <label
            htmlFor="reveal-wishlist"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold"
          >
            Update your own wishlist
          </label>
          <p className="text-xs text-cream/70">
            Forgot a size or favourite book? Your Secret Santa sees updates automatically.
          </p>
          <textarea
            id="reveal-wishlist"
            rows={3}
            maxLength={1200}
            value={wishlist}
            onChange={(e) => setWishlist(e.target.value)}
            className="w-full rounded-xl border border-cream/20 bg-evergreen px-4 py-2.5 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
          />
          <div className="flex items-center justify-end gap-3">
            {savedWishlist && (
              <span className="inline-flex items-center gap-1 text-xs text-gold">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Updated
              </span>
            )}
            <Button type="submit" variant="outline-light" size="sm" disabled={savingWishlist}>
              {savingWishlist ? 'Saving…' : 'Save note'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
