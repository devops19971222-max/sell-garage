import { BrandSpinner } from "@/components/ui/brand-spinner";

export function CalculatorLoading({ label = "Calculating…" }: { label?: string }) {
  return (
    <div className="calculator-loading" role="status" aria-live="polite" aria-busy="true">
      <div className="viewer-loader-panel calculator-loading-panel">
        <BrandSpinner id="calculator" />
        <div className="viewer-loader-copy">
          <p className="viewer-loader-title">{label}</p>
          <p className="viewer-loader-detail">Running the workbook calculation.</p>
        </div>
        <div className="viewer-loader-bar" aria-hidden="true">
          <span className="viewer-loader-bar-fill viewer-loader-bar-fill--indeterminate" />
        </div>
      </div>
    </div>
  );
}
