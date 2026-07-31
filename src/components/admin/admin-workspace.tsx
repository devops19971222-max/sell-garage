import { AdminCard } from "@/components/admin/admin-card";
import type { ReactNode } from "react";

export function AdminWorkspace({
  children,
  subnav,
  variant = "default",
}: {
  children: ReactNode;
  subnav: ReactNode;
  variant?: "default" | "glass";
}) {
  return (
    <AdminCard padding="none" variant={variant} className="admin-workspace">
      <div className="admin-workspace-nav">{subnav}</div>
      <div className="admin-workspace-body">{children}</div>
    </AdminCard>
  );
}
