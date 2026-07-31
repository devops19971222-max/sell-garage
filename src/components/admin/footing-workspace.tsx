import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { FootingSubnav } from "@/components/admin/footing-subnav";
import type { ReactNode } from "react";

export function FootingWorkspace({ children }: { children: ReactNode }) {
  return (
    <AdminWorkspace subnav={<FootingSubnav variant="workspace" />} variant="glass">
      {children}
    </AdminWorkspace>
  );
}
