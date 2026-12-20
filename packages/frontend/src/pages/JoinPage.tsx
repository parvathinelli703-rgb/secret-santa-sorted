import { useEffect, useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import type { JoinGroupResponse, PublicInviteResponse } from '@sss/shared';
import { api } from '../lib/api';
import { formatExchangeDate, formatInr, waitingUrlFor } from '../lib/format';
import { CardPageSkeleton } from '../components/Skeleton';
import { Badge, Button, CardRibbonCorner, CopyButton, ErrorBanner } from '../components/ui';
import { SantaHat, Snowman } from '../components/illustrations';

export function JoinPage({
  inviteCode,
  onNavigate,
}: {
  inviteCode: string;
  onNavigate: (path: string) => void;
}) {
  const [group, setGroup] = useState<PublicInviteResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [wishlist, setWishlist] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [joined, setJoined] = useState<JoinGroupResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    api
      .getInvite(inviteCode)
      .then((res) => {
        if (!cancelled) setGroup(res.group);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'This invite link could not be loaded.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [inviteCode]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter your name so your Santa knows who you are.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const res = await api.joinGroup(inviteCode, {
        name: name.trim(),
        wishlist: wishlist.trim(),
      });
      // Save link locally for convenience on this device (never sent to organiser)
      try {
        localStorage.setItem(`sss_personal_${res.group.groupId}`, res.token);
      } catch {
        // ignore storage errors
      }
      setJoined(res);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not join this exchange.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="px-5 py-14 sm:py-20">
        <CardPageSkeleton />
      </div>
    );
  }

  if (loadError || !group) {
    return (
      <div className="mx-auto max-w-lg px-5 py-16 text-center sm:py-24">
        <div className="card-ornament rounded-[22px] border border-gold/30 bg-evergreen-soft/85 p-10">
          <Snowman className="mx-auto mb-3 h-16 w-16" />
          <h1 className="font-display text-3xl font-medium text-cream">
            Invite link unavailable
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/75">
            {loadError || 'Double-check the link with your organiser.'}
          </p>
          <Button className="mt-7" variant="outline-light" onClick={() => onNavigate('/')}>
            Return home
          </Button>
        </div>
      </div>
    );
  }

  if (joined) {
    const personalUrl = waitingUrlFor(joined.token);
    return (
      <div className="mx-auto max-w-xl px-5 py-12 sm:py-20">
        <div className="foil-frame card-ornament animate-fade-up space-y-6 border border-gold/45 bg-cream p-8 text-center text-evergreen sm:p-10">
          <CardRibbonCorner />
          <div className="mx-auto flex flex-col items-center gap-2">
            <Snowman className="h-16 w-16" />
          </div>

          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              You&apos;re in, {joined.name}
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
              Save your personal link
            </h1>
            <p className="text-sm leading-relaxed text-evergreen/75">
              This private link is the <strong>only</strong> key to your match. Not even the
              organiser can look it up or recover it for you.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-berry/25 bg-berry-pale/70 p-5 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-berry">
              Bookmark or copy right now
            </p>
            <p className="break-all font-mono text-xs text-evergreen">{personalUrl}</p>
            <CopyButton text={personalUrl} label="Copy my private link" variant="berry" />
          </div>

          <Button
            variant="gold"
            size="lg"
            className="w-full"
            onClick={() => onNavigate(joined.personalPath)}
          >
            <span>Enter waiting room</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-12 sm:py-20">
      <div className="foil-frame card-ornament animate-fade-up relative border border-gold/40 bg-cream p-7 text-evergreen sm:p-10">
        <CardRibbonCorner />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[18px] border border-gold/25"
        />

        <div className="relative z-10 space-y-6">
          <div className="space-y-3 text-center">
            <SantaHat className="mx-auto h-12 w-12" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Ho ho ho, you&apos;re invited
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
              {group.name}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Badge tone="neutral">{formatInr(group.budgetInr)} budget</Badge>
              <Badge tone="neutral">{formatExchangeDate(group.exchangeDate)}</Badge>
              <Badge tone="pine">{group.participantCount} joined</Badge>
            </div>
          </div>

          {group.status !== 'OPEN' ? (
            <div className="rounded-2xl border border-berry/25 bg-berry-pale p-6 text-center text-sm text-berry">
              <p className="font-medium">This exchange has already been drawn.</p>
              <p className="mt-1.5 text-xs text-berry/85">
                If you already joined, open the personal link you saved when you signed up.
              </p>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-5">
              <div>
                <label
                  htmlFor="join-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-evergreen/75"
                >
                  Your display name
                </label>
                <input
                  id="join-name"
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="How your friends know you"
                  className="w-full rounded-xl border border-evergreen/20 bg-white/85 px-4 py-3 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="join-wishlist"
                  className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-evergreen/75"
                >
                  <span>Private wishlist</span>
                  <span className="inline-flex items-center gap-1 font-normal normal-case tracking-normal text-evergreen/60">
                    <Lock className="h-3 w-3 text-berry" aria-hidden="true" />
                    Only your Santa sees this
                  </span>
                </label>
                <textarea
                  id="join-wishlist"
                  rows={4}
                  maxLength={1200}
                  value={wishlist}
                  onChange={(e) => setWishlist(e.target.value)}
                  placeholder="Ideas, sizes, favourite authors, allergies, coffee/tea notes — or leave blank and add later."
                  className="w-full rounded-xl border border-evergreen/20 bg-white/85 px-4 py-3 text-sm leading-relaxed text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
                />
              </div>

              {formError && <ErrorBanner message={formError} tone="light" />}

              <Button
                type="submit"
                variant="gold"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? 'Joining…' : 'Join without an account'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
