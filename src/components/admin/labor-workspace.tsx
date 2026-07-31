import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { LaborSubnav } from "@/components/admin/labor-subnav";
import type { ReactNode } from "react";

export function LaborWorkspace({ children }: { children: ReactNode }) {
  return (
    <AdminWorkspace subnav={<LaborSubnav variant="workspace" />} variant="glass">
      {children}
    </AdminWorkspace>
  );
}
