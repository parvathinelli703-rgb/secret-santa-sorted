import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react';
import type { GroupSummary } from '@sss/shared';
import { api } from '../lib/api';
import type { OrganiserSession } from '../lib/auth';
import { defaultExchangeDate, formatExchangeDate, formatInr, inviteUrlFor } from '../lib/format';
import { Button, CardRibbonCorner, CopyButton, ErrorBanner } from '../components/ui';
import { Snowman } from '../components/illustrations';
import { OrganiserAuthPanel } from './OrganiserAuthPanel';

const BUDGET_PRESETS = [500, 1000, 1500, 2500];

export function CreateGroupWizard({
  session,
  onAuthenticated,
  onNavigate,
}: {
  session: OrganiserSession | null;
  onAuthenticated: (session: OrganiserSession) => void;
  onNavigate: (path: string) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [budgetInr, setBudgetInr] = useState(1500);
  const [exchangeDate, setExchangeDate] = useState(() => defaultExchangeDate());

  const [pairA, setPairA] = useState('');
  const [pairB, setPairB] = useState('');
  const [pairs, setPairs] = useState<Array<{ a: string; b: string }>>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<GroupSummary | null>(null);

  if (!session) {
    return (
      <OrganiserAuthPanel
        heading="Create your exchange"
        subtitle="Sign in with your organiser account to set up a private gift exchange."
        onAuthenticated={onAuthenticated}
      />
    );
  }

  const addPair = () => {
    const a = pairA.trim();
    const b = pairB.trim();
    if (!a || !b) {
      setError('Enter both names for a forbidden pair.');
      return;
    }
    if (a.toLowerCase() === b.toLowerCase()) {
      setError('A forbidden pair needs two different names.');
      return;
    }
    setError('');
    setPairs((prev) => [...prev, { a, b }]);
    setPairA('');
    setPairB('');
  };

  const handleNextStep1 = () => {
    if (!name.trim()) {
      setError('Give your gift exchange a name.');
      return;
    }
    if (!Number.isFinite(budgetInr) || budgetInr < 100 || budgetInr > 100000) {
      setError('Budget must be between ₹100 and ₹1,00,000.');
      return;
    }
    if (!exchangeDate) {
      setError('Choose an exchange date.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleCreate = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createGroup({
        name: name.trim(),
        budgetInr: Math.round(budgetInr),
        exchangeDate,
        forbiddenNamePairs: pairs,
      });
      setCreated(res.group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create group.');
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    const inviteUrl = inviteUrlFor(created.inviteCode);
    return (
      <div className="mx-auto max-w-xl px-5 py-14 sm:py-20">
        <div className="foil-frame card-ornament animate-fade-up space-y-7 border border-gold/45 bg-cream p-8 text-center text-evergreen sm:p-10">
          <CardRibbonCorner />
          <Snowman className="mx-auto h-16 w-16" />

          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Exchange ready
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
              {created.name}
            </h1>
            <p className="text-sm text-evergreen/75">
              {formatInr(created.budgetInr)} budget · {formatExchangeDate(created.exchangeDate)}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-evergreen/15 bg-cream-soft p-5 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-evergreen/70">
              Share this invite link
            </p>
            <p className="break-all font-mono text-xs text-evergreen sm:text-sm">{inviteUrl}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <CopyButton text={inviteUrl} label="Copy invite link" variant="primary" />
              <span className="text-xs text-evergreen/65">
                Code: <strong className="font-mono">{created.inviteCode}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              variant="gold"
              onClick={() => onNavigate(`/dashboard/${encodeURIComponent(created.groupId)}`)}
            >
              <span>Go to dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline-dark"
              onClick={() => onNavigate(`/join/${encodeURIComponent(created.inviteCode)}`)}
            >
              Preview join page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      {/* Progress indicator */}
      <div className="mb-8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 1 ? onNavigate('/') : setStep((step - 1) as 1 | 2))}
          className="inline-flex items-center gap-2 text-xs font-medium text-cream/75 transition hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{step === 1 ? 'Back home' : 'Previous step'}</span>
        </button>

        <ol className="flex items-center gap-2" aria-label="Wizard progress">
          {[1, 2, 3].map((n) => (
            <li
              key={n}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition ${
                n === step
                  ? 'bg-gold text-evergreen'
                  : n < step
                    ? 'bg-cream/20 text-gold'
                    : 'border border-cream/20 text-cream/50'
              }`}
              aria-current={n === step ? 'step' : undefined}
            >
              {n < step ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : n}
            </li>
          ))}
        </ol>
      </div>

      <div className="foil-frame card-ornament animate-fade-up border border-gold/40 bg-cream p-7 text-evergreen sm:p-10">
        <CardRibbonCorner />
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                Step 1 of 3
              </p>
              <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
                Exchange details
              </h1>
              <p className="text-sm text-evergreen/75">
                Set the occasion, gift budget in INR, and when you&apos;ll unwrap.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="group-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-evergreen/75"
                >
                  Group name
                </label>
                <input
                  id="group-name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Indiranagar Flatmates Secret Santa"
                  className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-3 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="group-budget"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-evergreen/75"
                >
                  Gift budget (INR)
                </label>
                <div className="mb-3 flex flex-wrap gap-2">
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudgetInr(preset)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                        budgetInr === preset
                          ? 'bg-evergreen text-cream'
                          : 'border border-evergreen/20 bg-cream-soft text-evergreen hover:border-evergreen'
                      }`}
                    >
                      {formatInr(preset)}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-evergreen/60">
                    ₹
                  </span>
                  <input
                    id="group-budget"
                    type="number"
                    min={100}
                    max={100000}
                    step={50}
                    value={budgetInr}
                    onChange={(e) => setBudgetInr(Number(e.target.value))}
                    className="w-full rounded-xl border border-evergreen/20 bg-white/80 py-3 pl-9 pr-4 text-sm text-evergreen focus:border-evergreen focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="exchange-date"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-evergreen/75"
                >
                  Exchange date
                </label>
                <input
                  id="exchange-date"
                  type="date"
                  value={exchangeDate}
                  onChange={(e) => setExchangeDate(e.target.value)}
                  className="w-full rounded-xl border border-evergreen/20 bg-white/80 px-4 py-3 text-sm text-evergreen focus:border-evergreen focus:outline-none"
                />
                <p className="mt-1.5 text-xs text-evergreen/60">
                  Defaults to 25 December of the current or next year.
                </p>
              </div>
            </div>

            {error && <ErrorBanner message={error} tone="light" />}

            <div className="flex justify-end pt-2">
              <Button type="button" variant="primary" onClick={handleNextStep1}>
                <span>Continue to rules</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                Step 2 of 3 · Optional
              </p>
              <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
                Forbidden pairs
              </h1>
              <p className="text-sm leading-relaxed text-evergreen/75">
                Stop partners or roommates from drawing each other. Rules match by first/display
                name when guests join — and you can edit them on your dashboard before running
                the draw.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input
                type="text"
                value={pairA}
                onChange={(e) => setPairA(e.target.value)}
                placeholder="First person (e.g. Aarav)"
                aria-label="First person name"
                className="rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
              />
              <input
                type="text"
                value={pairB}
                onChange={(e) => setPairB(e.target.value)}
                placeholder="Second person (e.g. Meera)"
                aria-label="Second person name"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addPair();
                  }
                }}
                className="rounded-xl border border-evergreen/20 bg-white/80 px-4 py-2.5 text-sm text-evergreen placeholder:text-evergreen/40 focus:border-evergreen focus:outline-none"
              />
              <Button type="button" variant="outline-dark" size="sm" onClick={addPair} className="h-[42px] px-4">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>

            {error && <ErrorBanner message={error} tone="light" />}

            {pairs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-evergreen/20 bg-cream-soft/60 p-6 text-center text-xs text-evergreen/65">
                No forbidden pairs yet. That&apos;s fine — everyone will be eligible to draw
                anyone except themselves.
              </div>
            ) : (
              <ul className="space-y-2">
                {pairs.map((p, idx) => (
                  <li
                    key={`${p.a}-${p.b}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-evergreen/12 bg-cream-soft px-4 py-3 text-sm"
                  >
                    <span>
                      <strong>{p.a}</strong>{' '}
                      <span className="mx-1.5 text-berry" aria-label="cannot draw or be drawn by">
                        ↔
                      </span>{' '}
                      <strong>{p.b}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPairs((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove rule between ${p.a} and ${p.b}`}
                      className="rounded-full p-1.5 text-evergreen/55 transition hover:bg-berry/10 hover:text-berry"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button type="button" variant="outline-dark" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setError('');
                  setStep(3);
                }}
              >
                <span>Review details</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                Step 3 of 3
              </p>
              <h1 className="font-display text-3xl font-medium tracking-tight text-evergreen sm:text-4xl">
                Ready to open invites?
              </h1>
              <p className="text-sm text-evergreen/75">
                Double-check your settings. We&apos;ll generate a unique invite link next.
              </p>
            </div>

            <dl className="divide-y divide-evergreen/10 rounded-2xl border border-evergreen/15 bg-cream-soft px-6 py-2 text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-evergreen/65">Group name</dt>
                <dd className="text-right font-medium text-evergreen">{name.trim()}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-evergreen/65">Budget</dt>
                <dd className="text-right font-medium text-evergreen">
                  {formatInr(budgetInr)} (INR)
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-evergreen/65">Exchange date</dt>
                <dd className="text-right font-medium text-evergreen">
                  {formatExchangeDate(exchangeDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-evergreen/65">Forbidden pairs</dt>
                <dd className="text-right font-medium text-evergreen">
                  {pairs.length === 0 ? 'None' : `${pairs.length} rule${pairs.length > 1 ? 's' : ''}`}
                </dd>
              </div>
            </dl>

            {error && <ErrorBanner message={error} tone="light" />}

            <div className="flex items-center justify-between pt-2">
              <Button type="button" variant="outline-dark" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button
                type="button"
                variant="gold"
                disabled={submitting}
                onClick={handleCreate}
              >
                {submitting ? 'Creating…' : 'Create & get invite link'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
