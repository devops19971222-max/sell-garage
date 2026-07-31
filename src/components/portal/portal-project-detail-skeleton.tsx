function SkeletonBar({ className }: { className?: string }) {
  return <div className={`portal-skeleton-bar ${className ?? ""}`.trim()} aria-hidden />;
}

export function PortalProjectDetailSkeleton() {
  return (
    <div className="grid gap-6" role="status" aria-live="polite" aria-busy="true" aria-label="Loading project">
      <section className="portal-project-detail-hero">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <SkeletonBar className="h-4 w-32" />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <SkeletonBar className="h-6 w-20 rounded-full" />
              <SkeletonBar className="h-4 w-28" />
            </div>
            <SkeletonBar className="mt-4 h-9 w-full max-w-md" />
            <SkeletonBar className="mt-3 h-5 w-full max-w-sm" />
          </div>
          <div className="text-right">
            <SkeletonBar className="ml-auto h-3 w-24" />
            <SkeletonBar className="ml-auto mt-3 h-9 w-36" />
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {["site", "contact"].map((section) => (
          <div key={section} className="portal-value-card">
            <div className="flex items-start justify-between gap-4">
              <SkeletonBar className="h-4 w-28" />
              <SkeletonBar className="h-8 w-16 rounded-full" />
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: section === "site" ? 5 : 3 }).map((_, index) => (
                <div key={index} className={section === "site" && index === 4 ? "sm:col-span-2" : ""}>
                  <SkeletonBar className="h-3 w-16" />
                  <SkeletonBar className="mt-2 h-4 w-full max-w-[12rem]" />
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <section className="portal-quote-buildings">
        <header className="portal-quote-buildings-header">
          <div className="portal-quote-buildings-header-copy">
            <SkeletonBar className="h-3 w-28" />
            <SkeletonBar className="h-6 w-32" />
          </div>
          <SkeletonBar className="h-8 w-24 rounded-full" />
        </header>
        <div className="portal-quote-buildings-list">
          <article className="portal-value-card portal-quote-building-card">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <SkeletonBar className="h-6 w-32" />
                <SkeletonBar className="mt-2 h-4 w-full max-w-xs" />
              </div>
              <SkeletonBar className="h-7 w-28" />
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index}>
                  <SkeletonBar className="h-3 w-16" />
                  <SkeletonBar className="mt-2 h-4 w-20" />
                </div>
              ))}
            </dl>
          </article>
        </div>
      </section>

      <div className="portal-value-card">
        <SkeletonBar className="h-4 w-40" />
        <SkeletonBar className="mt-4 h-10 w-full max-w-xs rounded-lg" />
      </div>
    </div>
  );
}
