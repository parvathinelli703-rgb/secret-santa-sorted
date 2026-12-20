import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, RefreshCw, Sparkles } from 'lucide-react';
import type { ParticipantStateResponse } from '@sss/shared';
import { api } from '../lib/api';
import { daysUntil, formatExchangeDate, formatInr, waitingUrlFor } from '../lib/format';
import { CardPageSkeleton } from '../components/Skeleton';
import { Badge, Button, CardRibbonCorner, CopyButton, ErrorBanner } from '../components/ui';
import { GiftStack, Snowman } from '../components/illustrations';

export function WaitingRoomPage({
  token,
  onNavigate,
}: {
  token: string;
  onNavigate: (path: string) => void;
}) {
  const [state, setState] = useState<ParticipantStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [wishlist, setWishlist] = useState('');
  const wishlistInitializedRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const loadState = useCallback(async () => {
    setError('');
    try {
      const res = await api.getParticipantState(token);
      setState(res);
      if (!wishlistInitializedRef.current) {
        setWishlist(res.wishlist);
        wishlistInitializedRef.current = true;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your waiting room.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  // Gentle auto-refresh while waiting for the draw
  useEffect(() => {
    if (!state || state.group.status !== 'OPEN') return;
    const id = window.setInterval(loadState, 15_000);
    return () => window.clearInterval(id);
  }, [state, loadState]);

  const handleSaveWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setError('');
    try {
      await api.updateWishlist(token, wishlist);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save wishlist.');
    } finally {
      setSaving(false);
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

  const remainingDays = daysUntil(state.group.exchangeDate);
  const personalUrl = waitingUrlFor(token);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-5 py-12 sm:py-16">
      <div className="foil-frame card-ornament animate-fade-up border border-gold/40 bg-cream p-7 text-evergreen sm:p-10">
        <CardRibbonCorner />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone={state.group.status === 'DRAWN' ? 'berry' : 'neutral'}>
            {state.group.status === 'DRAWN' ? 'The draw is live' : 'Waiting for draw'}
          </Badge>
          <button
            type="button"
            onClick={loadState}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-evergreen/70 transition hover:text-evergreen"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Check status</span>
          </button>
        </div>

        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Welcome back, {state.name}
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
            {state.group.name}
          </h1>
          <p className="text-sm text-evergreen/75">
            {formatInr(state.group.budgetInr)} budget · {formatExchangeDate(state.group.exchangeDate)}
            {remainingDays !== null && remainingDays >= 0 && (
              <> · {remainingDays === 0 ? 'Today!' : `${remainingDays} days away`}</>
            )}
          </p>
        </div>

        {state.status === 'DROPPED' ? (
          <div className="mt-7 rounded-2xl border border-evergreen/15 bg-cream-soft p-5 text-sm text-evergreen/80">
            The organiser marked you as unable to join this exchange. Reach out to them if this
            was a mistake.
          </div>
        ) : state.group.status === 'DRAWN' ? (
          <div className="mt-8 space-y-4 rounded-2xl border border-gold/45 bg-evergreen p-6 text-center text-cream">
            <Sparkles className="mx-auto h-6 w-6 text-gold" aria-hidden="true" />
            <h2 className="font-display text-2xl font-medium">Your match is sealed &amp; ready</h2>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-cream/75">
              Head to your reveal card when you&apos;re ready to break the wax seal.
            </p>
            <Button
              variant="gold"
              size="lg"
              onClick={() => onNavigate(`/reveal/${encodeURIComponent(token)}`)}
            >
              <span>{state.hasRevealed ? 'View my match' : 'Go to reveal card'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <div className="mt-7 flex flex-col items-center gap-4 rounded-2xl border border-evergreen/12 bg-cream-soft p-5 text-center sm:flex-row sm:text-left">
            <GiftStack className="h-24 w-28 shrink-0" />
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 hidden h-5 w-5 shrink-0 text-gold-deep sm:block" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-evergreen/80 sm:text-sm">
                <strong>{state.group.participantCount}</strong>{' '}
                {state.group.participantCount === 1 ? 'person has' : 'people have'} joined so far.
                Once your organiser runs the draw, this room will unlock your sealed reveal card.
              </p>
            </div>
          </div>
        )}

        {/* Editable private wishlist */}
        {state.status === 'ACTIVE' && (
          <form onSubmit={handleSaveWishlist} className="mt-8 space-y-3 border-t border-evergreen/12 pt-7">
            <label
              htmlFor="waiting-wishlist"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-evergreen/75"
            >
              Your private wishlist
            </label>
            <textarea
              id="waiting-wishlist"
              rows={4}
              maxLength={1200}
              value={wishlist}
              onChange={(e) => setWishlist(e.target.value)}
              placeholder="Add ideas, sizes, favourite books, snacks, or anything you'd love this winter."
              className="w-full rounded-xl border border-evergreen/20 bg-white/85 px-4 py-3 text-sm leading-relaxed text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
            />
            {error && <ErrorBanner message={error} tone="light" />}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-evergreen/60">
                Only your Secret Santa will ever see this note.
              </span>
              <div className="flex items-center gap-3">
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-evergreen">
                    <Check className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                    Saved
                  </span>
                )}
                <Button type="submit" variant="primary" size="sm" disabled={saving}>
                  {saving ? 'Saving…' : 'Save wishlist'}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Private link reminder */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-cream/15 bg-evergreen-soft/75 px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-xs text-cream/75">
          Keep your personal link safe — we never store it in plain text.
        </p>
        <CopyButton text={personalUrl} label="Copy my link" variant="outline-light" />
      </div>
    </div>
  );
}
