import { PortalProjectDetailSkeleton } from "@/components/portal/portal-project-detail-skeleton";

export default function QuoteDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
      <PortalProjectDetailSkeleton />
    </div>
  );
}
