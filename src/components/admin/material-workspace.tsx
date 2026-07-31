import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { MaterialSubnav } from "@/components/admin/material-subnav";
import type { ReactNode } from "react";

export function MaterialWorkspace({ children }: { children: ReactNode }) {
  return (
    <AdminWorkspace subnav={<MaterialSubnav variant="workspace" />} variant="default">
      {children}
    </AdminWorkspace>
  );
}
