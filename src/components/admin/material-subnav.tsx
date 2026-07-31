import { AdminSubnav } from "@/components/admin/admin-subnav";

const links = [
  { href: "/backoffice/master/material-prices", label: "Prices" },
  { href: "/backoffice/master/material-bom", label: "BOM" },
  { href: "/backoffice/master/material-rules", label: "Rules" },
];

export function MaterialSubnav({ variant = "standalone" }: { variant?: "standalone" | "workspace" }) {
  return <AdminSubnav links={links} ariaLabel="Material sections" variant={variant} />;
}
