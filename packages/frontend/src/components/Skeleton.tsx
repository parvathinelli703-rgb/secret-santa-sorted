import { GiftStack, Snowman } from './illustrations';

export function SkeletonBlock({
  className = '',
  tone = 'dark',
}: {
  className?: string;
  tone?: 'dark' | 'light';
}) {
  return (
    <div
      aria-hidden="true"
      className={`${tone === 'light' ? 'skeleton-light' : 'skeleton'} rounded-xl ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading dashboard">
      <div className="flex flex-col items-center gap-2 py-2 text-center sm:flex-row sm:text-left">
        <GiftStack className="h-14 w-16 shrink-0 opacity-85" />
        <div>
          <p className="font-display text-lg text-cream">Gathering your exchange…</p>
          <p className="text-xs text-cream/65">Checking Santa&apos;s private ledger.</p>
        </div>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-10 w-72" />
        </div>
        <SkeletonBlock className="h-11 w-44 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <SkeletonBlock className="h-72 lg:col-span-2" />
        <SkeletonBlock className="h-72" />
      </div>
    </div>
  );
}

export function CardPageSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-xl space-y-6 rounded-[22px] border border-gold/30 bg-cream p-8 text-center shadow-card sm:p-10"
      aria-label="Loading exchange"
    >
      <Snowman className="mx-auto h-14 w-14 opacity-90" />
      <p className="font-display text-base text-evergreen/75">Checking Santa&apos;s ledger…</p>
      <SkeletonBlock tone="light" className="mx-auto h-4 w-36" />
      <SkeletonBlock tone="light" className="mx-auto h-10 w-64" />
      <SkeletonBlock tone="light" className="h-20 w-full" />
      <SkeletonBlock tone="light" className="h-12 w-full rounded-full" />
    </div>
  );
}
