import { AdminSubnav } from "@/components/admin/admin-subnav";

const links = [
  { href: "/backoffice/master/labor-roles", label: "Rates" },
  { href: "/backoffice/master/labor-time-estimates", label: "Time estimates" },
  { href: "/backoffice/master/labor-settings", label: "Constraints" },
];

export function LaborSubnav({ variant = "standalone" }: { variant?: "standalone" | "workspace" }) {
  return <AdminSubnav links={links} ariaLabel="Labor sections" variant={variant} />;
}
