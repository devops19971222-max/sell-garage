import { AcceptedProductRadialChart } from "@/components/admin/accepted-product-radial-chart";
import type { AcceptedProductBreakdownSlice } from "@/lib/accepted-product-breakdown";

export function AcceptedProductMixPanel({
  slices,
}: {
  slices: AcceptedProductBreakdownSlice[];
}) {
  return (
    <div className="accepted-product-mix-panel">
      <AcceptedProductRadialChart slices={slices} />
    </div>
  );
}
