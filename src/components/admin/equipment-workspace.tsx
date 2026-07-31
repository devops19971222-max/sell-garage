import { AdminWorkspace } from "@/components/admin/admin-workspace";
import { EquipmentSubnav } from "@/components/admin/equipment-subnav";
import type { ReactNode } from "react";

export function EquipmentWorkspace({ children }: { children: ReactNode }) {
  return (
    <AdminWorkspace subnav={<EquipmentSubnav variant="workspace" />} variant="glass">
      {children}
    </AdminWorkspace>
  );
}
