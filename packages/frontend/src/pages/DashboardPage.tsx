import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Check,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Shuffle,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react';
import type { GroupDetailResponse, GroupSummary } from '@sss/shared';
import { api } from '../lib/api';
import type { OrganiserSession } from '../lib/auth';
import { formatExchangeDate, formatInr, formatShortDate, inviteUrlFor } from '../lib/format';
import { DashboardSkeleton } from '../components/Skeleton';
import { Badge, Button, CardRibbonCorner, CopyButton, ErrorBanner } from '../components/ui';
import { GiftStack } from '../components/illustrations';
import { OrganiserAuthPanel } from './OrganiserAuthPanel';

export function DashboardPage({
  groupId,
  session,
  onAuthenticated,
  onNavigate,
}: {
  groupId?: string;
  session: OrganiserSession | null;
  onAuthenticated: (session: OrganiserSession) => void;
  onNavigate: (path: string) => void;
}) {
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [detail, setDetail] = useState<GroupDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [pairA, setPairA] = useState('');
  const [pairB, setPairB] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const [confirmDrawOpen, setConfirmDrawOpen] = useState(false);
  const [dropoutTarget, setDropoutTarget] = useState<{ id: string; name: string } | null>(null);

  const loadData = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setError('');
    try {
      const listRes = await api.listGroups();
      setGroups(listRes.groups);

      const targetId = groupId ?? listRes.groups[0]?.groupId;
      if (targetId) {
        const detailRes = await api.getGroup(targetId);
        setDetail(detailRes);
      } else {
        setDetail(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [session, groupId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!session) {
    return (
      <OrganiserAuthPanel
        heading="Organiser dashboard"
        subtitle="Sign in to track sign-ups, manage forbidden pairs, and run your draw."
        onAuthenticated={onAuthenticated}
      />
    );
  }

  const handleAddPair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    if (!pairA || !pairB || pairA === pairB) {
      setError('Choose two different participants.');
      return;
    }
    setBusyAction(true);
    setError('');
    try {
      await api.addForbiddenPair(detail.group.groupId, { a: pairA, b: pairB, kind: 'ID' });
      setPairA('');
      setPairB('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add forbidden pair.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeletePair = async (pairId: string) => {
    if (!detail) return;
    setBusyAction(true);
    setError('');
    try {
      await api.deleteForbiddenPair(detail.group.groupId, pairId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove forbidden pair.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRunDraw = async () => {
    if (!detail) return;
    setBusyAction(true);
    setError('');
    setStatusMessage('');
    try {
      const res = await api.runDraw(detail.group.groupId);
      setConfirmDrawOpen(false);
      setStatusMessage(
        `Draw complete for ${res.participantCount} participants. Everyone's personal link now reveals their sealed match.`
      );
      await loadData();
    } catch (err) {
      setConfirmDrawOpen(false);
      setError(err instanceof Error ? err.message : 'Draw could not be completed.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDropout = async () => {
    if (!detail || !dropoutTarget) return;
    setBusyAction(true);
    setError('');
    setStatusMessage('');
    try {
      const res = await api.markDropout(detail.group.groupId, dropoutTarget.id);
      setDropoutTarget(null);
      setStatusMessage(
        `${dropoutTarget.name} was removed cleanly. ${res.affectedCount} affected participant${
          res.affectedCount === 1 ? ' was' : 's were'
        } quietly notified — everyone else's match stayed untouched.`
      );
      await loadData();
    } catch (err) {
      setDropoutTarget(null);
      setError(err instanceof Error ? err.message : 'Could not process dropout.');
    } finally {
      setBusyAction(false);
    }
  };

  const resolveLabel = (val: string, kind: 'ID' | 'NAME') => {
    if (kind === 'NAME' || !detail) return val;
    return detail.participants.find((p) => p.participantId === val)?.name ?? val;
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {loading && !detail ? (
        <DashboardSkeleton />
      ) : groups.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-3xl border border-cream/15 bg-evergreen-soft/75 p-10 text-center">
          <GiftStack className="mx-auto mb-4 h-28 w-32" />
          <p className="font-display text-3xl font-medium text-cream">No exchanges yet</p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-cream/75">
            Create your first winter gift exchange to get an invite link and start gathering
            wishlists.
          </p>
          <Button className="mt-7" onClick={() => onNavigate('/create')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create first exchange</span>
          </Button>
        </div>
      ) : detail ? (
        <div className="space-y-8">
          {/* Group selector if multiple */}
          {groups.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <button
                  key={g.groupId}
                  type="button"
                  onClick={() => onNavigate(`/dashboard/${encodeURIComponent(g.groupId)}`)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    g.groupId === detail.group.groupId
                      ? 'bg-gold text-evergreen'
                      : 'border border-cream/20 text-cream/80 hover:border-gold/50'
                  }`}
                >
                  {g.name}
                </button>
              ))}
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge tone={detail.group.status === 'DRAWN' ? 'berry' : 'gold'}>
                  {detail.group.status === 'DRAWN' ? 'Draw complete' : 'Collecting guests'}
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs text-cream/65">
                  <Lock className="h-3 w-3 text-gold" aria-hidden="true" />
                  Zero assignment visibility
                </span>
              </div>
              <h1 className="font-display text-3xl font-medium tracking-tight text-cream sm:text-5xl">
                {detail.group.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline-light" size="sm" onClick={loadData}>
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </Button>
              {detail.group.status === 'OPEN' && (
                <Button
                  variant="gold"
                  disabled={detail.group.activeCount < 2 || busyAction}
                  onClick={() => setConfirmDrawOpen(true)}
                >
                  <Shuffle className="h-4 w-4" aria-hidden="true" />
                  <span>Run the draw</span>
                </Button>
              )}
            </div>
          </div>

          {error && <ErrorBanner message={error} />}
          {statusMessage && (
            <div
              role="status"
              className="rounded-2xl border border-gold/45 bg-evergreen-soft px-5 py-3.5 text-sm text-cream"
            >
              {statusMessage}
            </div>
          )}

          {detail.group.status === 'DRAWN' && (
            <div
              aria-label="Draw guarantees"
              className="flex flex-wrap items-center gap-2.5"
            >
              <Badge tone="gold">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Single unbroken cycle</span>
              </Badge>
              <Badge tone="gold">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Forbidden pairs honoured</span>
              </Badge>
              <Badge tone="gold">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Organiser can&apos;t see matches</span>
              </Badge>
            </div>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-[20px] border border-gold/25 bg-evergreen-soft/80 p-5 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                Active guests
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-cream">
                {detail.group.activeCount}
              </p>
            </div>
            <div className="rounded-[20px] border border-gold/25 bg-evergreen-soft/80 p-5 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                Budget
              </p>
              <p className="mt-2 font-display text-3xl font-medium text-gold">
                {formatInr(detail.group.budgetInr)}
              </p>
            </div>
            <div className="rounded-[20px] border border-gold/25 bg-evergreen-soft/80 p-5 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                Exchange date
              </p>
              <p className="mt-2 text-base font-medium text-cream sm:text-lg">
                {formatExchangeDate(detail.group.exchangeDate)}
              </p>
            </div>
            <div className="rounded-[20px] border border-gold/25 bg-evergreen-soft/80 p-5 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/65">
                Invite code
              </p>
              <p className="mt-2 font-mono text-xl font-semibold tracking-wider text-cream">
                {detail.group.inviteCode}
              </p>
            </div>
          </div>

          {/* Main grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Participants */}
            <section className="foil-frame card-ornament border border-gold/35 bg-cream p-6 text-evergreen sm:p-8 lg:col-span-2">
              <CardRibbonCorner />
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-medium text-evergreen">
                    Participants
                  </h2>
                  <p className="mt-1 text-xs text-evergreen/70">
                    Wishlists and drawn matches remain strictly private to each guest.
                  </p>
                </div>
                <Users className="h-5 w-5 text-gold-deep" aria-hidden="true" />
              </div>

              {detail.participants.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-evergreen/20 bg-cream-soft/70 p-10 text-center">
                  <GiftStack className="mx-auto mb-3 h-24 w-28" />
                  <p className="font-display text-xl text-evergreen">Waiting for guests</p>
                  <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-evergreen/70">
                    Share the invite link so people can enter their name and private wishlist.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-evergreen/10">
                  {detail.participants.map((p) => (
                    <li
                      key={p.participantId}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-base font-medium ${
                              p.status === 'DROPPED'
                                ? 'text-evergreen/45 line-through'
                                : 'text-evergreen'
                            }`}
                          >
                            {p.name}
                          </span>
                          {p.status === 'DROPPED' && <Badge tone="neutral">Dropped out</Badge>}
                          {p.status === 'ACTIVE' && p.hasRevealed && (
                            <Badge tone="pine">Revealed</Badge>
                          )}
                        </div>
                        <p className="text-xs text-evergreen/65">
                          Joined {formatShortDate(p.joinedAt)} ·{' '}
                          {p.hasWishlist ? 'Wishlist added' : 'No wishlist yet'}
                        </p>
                      </div>

                      {detail.group.status === 'DRAWN' && p.status === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() =>
                            setDropoutTarget({ id: p.participantId, name: p.name })
                          }
                          disabled={busyAction || detail.group.activeCount <= 2}
                          className="inline-flex items-center gap-1.5 self-start rounded-full border border-berry/25 px-3 py-1.5 text-xs font-medium text-berry transition hover:bg-berry hover:text-cream disabled:opacity-40 sm:self-center"
                        >
                          <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark dropped out</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Right column: Invite & Forbidden Pairs */}
            <div className="space-y-6">
              <section className="rounded-[22px] border border-gold/25 bg-evergreen-soft/90 p-6 shadow-card">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  <span>Invite link</span>
                </div>
                <p className="mt-3 break-all rounded-xl bg-evergreen-ink/60 px-3.5 py-2.5 font-mono text-xs text-cream/90">
                  {inviteUrlFor(detail.group.inviteCode)}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <CopyButton
                    text={inviteUrlFor(detail.group.inviteCode)}
                    label="Copy invite link"
                    variant="gold"
                  />
                  <Button
                    variant="outline-light"
                    size="sm"
                    onClick={() =>
                      onNavigate(`/join/${encodeURIComponent(detail.group.inviteCode)}`)
                    }
                  >
                    Preview
                  </Button>
                </div>
              </section>

              <section className="rounded-[22px] border border-gold/25 bg-evergreen-soft/90 p-6 shadow-card">
                <h2 className="font-display text-xl font-medium text-cream">Forbidden pairs</h2>
                <p className="mt-1 text-xs leading-relaxed text-cream/70">
                  Neither person in a pair can draw the other.
                </p>

                {detail.forbiddenPairs.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-cream/15 p-4 text-center text-xs text-cream/55">
                    No restrictions set.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {detail.forbiddenPairs.map((fp) => (
                      <li
                        key={fp.pairId}
                        className="flex items-center justify-between rounded-xl bg-evergreen-ink/55 px-3.5 py-2.5 text-xs text-cream"
                      >
                        <span>
                          <strong>{resolveLabel(fp.a, fp.kind)}</strong>{' '}
                          <span className="mx-1 text-gold">↔</span>{' '}
                          <strong>{resolveLabel(fp.b, fp.kind)}</strong>
                        </span>
                        {detail.group.status === 'OPEN' && (
                          <button
                            type="button"
                            onClick={() => handleDeletePair(fp.pairId)}
                            aria-label="Remove forbidden pair"
                            className="rounded-full p-1 text-cream/55 transition hover:text-berry-pale"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {detail.group.status === 'OPEN' && detail.participants.length >= 2 && (
                  <form onSubmit={handleAddPair} className="mt-4 space-y-2.5 border-t border-cream/10 pt-4">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={pairA}
                        onChange={(e) => setPairA(e.target.value)}
                        aria-label="First participant"
                        className="rounded-xl border border-cream/20 bg-evergreen px-3 py-2 text-xs text-cream focus:border-gold focus:outline-none"
                      >
                        <option value="">Person A</option>
                        {detail.participants.map((p) => (
                          <option key={p.participantId} value={p.participantId}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={pairB}
                        onChange={(e) => setPairB(e.target.value)}
                        aria-label="Second participant"
                        className="rounded-xl border border-cream/20 bg-evergreen px-3 py-2 text-xs text-cream focus:border-gold focus:outline-none"
                      >
                        <option value="">Person B</option>
                        {detail.participants.map((p) => (
                          <option key={p.participantId} value={p.participantId}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      type="submit"
                      variant="outline-light"
                      size="sm"
                      disabled={busyAction}
                      className="w-full"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add rule</span>
                    </Button>
                  </form>
                )}
              </section>
            </div>
          </div>

          {/* Draw confirmation modal */}
          {confirmDrawOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-40 flex items-center justify-center bg-evergreen-ink/75 p-5 backdrop-blur-sm"
            >
              <div className="w-full max-w-md space-y-5 rounded-3xl border border-gold/45 bg-cream p-7 text-evergreen shadow-editorial">
                <h2 className="font-display text-2xl font-medium">Run the draw now?</h2>
                <p className="text-sm leading-relaxed text-evergreen/80">
                  We&apos;ll pair all <strong>{detail.group.activeCount}</strong> active guests
                  into one secret cycle honouring your{' '}
                  <strong>{detail.forbiddenPairs.length}</strong> forbidden rule
                  {detail.forbiddenPairs.length === 1 ? '' : 's'}. Once drawn, new guests
                  cannot join and even you won&apos;t see who drew whom.
                </p>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    variant="outline-dark"
                    size="sm"
                    onClick={() => setConfirmDrawOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="gold"
                    size="sm"
                    disabled={busyAction}
                    onClick={handleRunDraw}
                  >
                    {busyAction ? 'Drawing…' : 'Confirm & run draw'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Dropout confirmation modal */}
          {dropoutTarget && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-40 flex items-center justify-center bg-evergreen-ink/75 p-5 backdrop-blur-sm"
            >
              <div className="w-full max-w-md space-y-5 rounded-3xl border border-berry/40 bg-cream p-7 text-evergreen shadow-editorial">
                <h2 className="font-display text-2xl font-medium">
                  Remove {dropoutTarget.name}?
                </h2>
                <p className="text-sm leading-relaxed text-evergreen/80">
                  We&apos;ll splice around <strong>{dropoutTarget.name}</strong> (and swap if
                  needed to honour forbidden pairs). Only the affected guest(s) will be quietly
                  notified — to protect privacy, we won&apos;t tell you who they were.
                </p>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    variant="outline-dark"
                    size="sm"
                    onClick={() => setDropoutTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="berry"
                    size="sm"
                    disabled={busyAction}
                    onClick={handleConfirmDropout}
                  >
                    {busyAction ? 'Repairing cycle…' : 'Remove & repair'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
