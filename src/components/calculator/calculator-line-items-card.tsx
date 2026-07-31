import { AdminCard } from "@/components/admin/admin-card";
import type { ReactNode } from "react";

export function CalculatorLineItemsCard({
  title,
  description,
  headerRight,
  children,
}: {
  title: string;
  description?: string;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AdminCard padding="none" variant="glass" className="calculator-line-items-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-paper">{title}</h3>
          {description ? <p className="mt-1 text-xs text-muted">{description}</p> : null}
        </div>
        {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
      </div>
      <div className="calculator-line-items-shell">{children}</div>
    </AdminCard>
  );
}
