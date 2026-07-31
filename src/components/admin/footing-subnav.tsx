import { AdminSubnav } from "@/components/admin/admin-subnav";

const links = [
  { href: "/backoffice/master/footing-prices", label: "Prices" },
  { href: "/backoffice/master/footing-bom", label: "Quantity (in Number)" },
  { href: "/backoffice/master/footing-length", label: "Variables" },
  { href: "/backoffice/master/footing-labor", label: "Labor" },
  { href: "/backoffice/master/footing-equipment", label: "Equipment" },
];

export function FootingSubnav({ variant = "standalone" }: { variant?: "standalone" | "workspace" }) {
  return <AdminSubnav links={links} ariaLabel="Footing sections" variant={variant} />;
}
