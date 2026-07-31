import { AdminSubnav } from "@/components/admin/admin-subnav";

const links = [
  { href: "/backoffice/master/equipment-products", label: "Rates" },
  { href: "/backoffice/master/equipment-timing-estimates", label: "Time estimates" },
  { href: "/backoffice/master/equipment-settings", label: "Constants" },
];

export function EquipmentSubnav({ variant = "standalone" }: { variant?: "standalone" | "workspace" }) {
  return <AdminSubnav links={links} ariaLabel="Equipment sections" variant={variant} />;
}
