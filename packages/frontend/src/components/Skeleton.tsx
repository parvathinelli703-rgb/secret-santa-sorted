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
    <div className="mx-auto w-full max-w-xl space-y-6 rounded-3xl border border-gold/20 bg-cream p-8 sm:p-10">
      <SkeletonBlock tone="light" className="mx-auto h-4 w-36" />
      <SkeletonBlock tone="light" className="mx-auto h-10 w-64" />
      <SkeletonBlock tone="light" className="mx-auto h-4 w-48" />
      <SkeletonBlock tone="light" className="h-24 w-full" />
      <SkeletonBlock tone="light" className="h-12 w-full rounded-full" />
    </div>
  );
}
