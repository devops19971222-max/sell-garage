import { AdminCard } from "@/components/admin/admin-card";
import type { ReactNode } from "react";

export function CalculatorWorkspace({
  sidebar,
  children,
}: {
  sidebar: ReactNode;
  children: ReactNode;
}) {
  return (
    <AdminCard padding="none" variant="glass" className="calculator-workspace overflow-hidden">
      <div className="calculator-workspace-grid">
        <aside className="calculator-workspace-sidebar">{sidebar}</aside>
        <div className="calculator-workspace-main">{children}</div>
      </div>
    </AdminCard>
  );
}
