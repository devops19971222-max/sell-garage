import { BrandSpinner } from "@/components/ui/brand-spinner";

export function AdminTableLoading({
  title = "Loading data",
  detail = "Fetching records from the database…",
}: {
  title?: string;
  detail?: string;
}) {
  return (
    <div className="admin-table-loading" role="status" aria-live="polite" aria-busy="true">
      <div className="viewer-loader-panel admin-table-loading-panel">
        <BrandSpinner id="admin-table" />
        <div className="viewer-loader-copy">
          <p className="viewer-loader-title">{title}</p>
          <p className="viewer-loader-detail">{detail}</p>
        </div>
        <div className="viewer-loader-bar" aria-hidden="true">
          <span className="viewer-loader-bar-fill viewer-loader-bar-fill--indeterminate" />
        </div>
      </div>
    </div>
  );
}
