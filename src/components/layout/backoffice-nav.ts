import {
  IconAnchor,
  IconBell,
  IconCheck,
  IconDatabase,
  IconHistory,
  IconLayoutGrid,
  IconMail,
  IconPackage,
  IconPencil,
  IconPlus,
  IconSettings,
  IconTruck,
  IconUsers,
} from "@/components/admin/admin-icons";
import type { BackofficeSectionId } from "@/lib/backoffice-sections";
import {
  HISTORY_PREFIX,
  LOGIC_TEST_PREFIX,
  MATERIAL_DATA_PREFIX,
  PORTAL_MGMT_PREFIX,
} from "@/lib/backoffice-sections";
import type { ComponentType } from "react";

export type BackofficeNavLink = {
  href: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  exact?: boolean;
  cta?: boolean;
};

export type BackofficeNavSection = {
  id: BackofficeSectionId;
  label: string;
  description: string;
  eyebrow: string;
  icon?: ComponentType<{ className?: string }>;
  links: BackofficeNavLink[];
};

export const BACKOFFICE_NAV_SECTIONS: BackofficeNavSection[] = [
  {
    id: "material-data",
    label: "Material Data",
    description: "Master pricing, roles, and catalog controls.",
    eyebrow: "Admin",
    icon: IconPackage,
    links: [
      { href: MATERIAL_DATA_PREFIX, label: "Overview", icon: IconLayoutGrid, exact: true },
      { href: `${MATERIAL_DATA_PREFIX}/material-prices`, label: "Material", icon: IconPackage },
      { href: `${MATERIAL_DATA_PREFIX}/labor-roles`, label: "Labor", icon: IconUsers },
      { href: `${MATERIAL_DATA_PREFIX}/footing-prices`, label: "Footings", icon: IconAnchor },
      { href: `${MATERIAL_DATA_PREFIX}/equipment-products`, label: "Equipment", icon: IconTruck },
      { href: `${MATERIAL_DATA_PREFIX}/settings`, label: "Settings", icon: IconSettings },
    ],
  },
  {
    id: "logic-test",
    label: "Logic Test",
    description: "Quote simulation, calculators, and scenario tools.",
    eyebrow: "Workspace",
    icon: IconDatabase,
    links: [
      { href: `${LOGIC_TEST_PREFIX}/quotes`, label: "Test quotes", icon: IconDatabase },
      {
        href: `${LOGIC_TEST_PREFIX}/quotes/new`,
        label: "New test quote",
        icon: IconPlus,
        cta: true,
      },
      { href: `${LOGIC_TEST_PREFIX}/material`, label: "Material", icon: IconPackage },
      { href: `${LOGIC_TEST_PREFIX}/labor`, label: "Labor", icon: IconUsers },
      { href: `${LOGIC_TEST_PREFIX}/footings`, label: "Footings", icon: IconAnchor },
      { href: `${LOGIC_TEST_PREFIX}/equipment`, label: "Equipment", icon: IconTruck },
      { href: `${LOGIC_TEST_PREFIX}/configurator`, label: "Configurator", icon: IconPencil },
    ],
  },
  {
    id: "portal",
    label: "User Portal Management",
    description: "Manage customers, quotes, payments, showcase projects, and inquiries.",
    eyebrow: "Users",
    icon: IconUsers,
    links: [
      { href: `${PORTAL_MGMT_PREFIX}/users`, label: "User management", icon: IconUsers },
      { href: `${PORTAL_MGMT_PREFIX}/quotes`, label: "Quote management", icon: IconDatabase },
      {
        href: `${PORTAL_MGMT_PREFIX}/payments`,
        label: "Payment review",
        icon: IconCheck,
      },
      { href: `${PORTAL_MGMT_PREFIX}/projects`, label: "Project management", icon: IconLayoutGrid },
      { href: `${PORTAL_MGMT_PREFIX}/inquiries`, label: "Inquiry management", icon: IconMail },
    ],
  },
  {
    id: "history",
    label: "History",
    description: "Portal login attempts, quote payments, and unexpected errors.",
    eyebrow: "Activity",
    icon: IconHistory,
    links: [
      { href: `${HISTORY_PREFIX}/login`, label: "Login", icon: IconUsers },
      { href: `${HISTORY_PREFIX}/pay-quote`, label: "Pay quote", icon: IconDatabase },
      { href: `${HISTORY_PREFIX}/errors`, label: "Unexpected errors", icon: IconBell },
    ],
  },
];

export function isBackofficeNavLinkActive(pathname: string, link: BackofficeNavLink) {
  const { href, exact } = link;

  if (href === `${LOGIC_TEST_PREFIX}/quotes`) {
    return (
      pathname === href ||
      (pathname.startsWith(`${LOGIC_TEST_PREFIX}/quotes/`) &&
        !pathname.startsWith(`${LOGIC_TEST_PREFIX}/quotes/new`))
    );
  }

  if (href === `${PORTAL_MGMT_PREFIX}/quotes`) {
    return pathname === href || pathname.startsWith(`${PORTAL_MGMT_PREFIX}/quotes/`);
  }

  if (href === `${MATERIAL_DATA_PREFIX}/labor-roles`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MATERIAL_DATA_PREFIX}/labor-`) ||
      pathname.startsWith(`${href}/`)
    );
  }

  if (href === `${MATERIAL_DATA_PREFIX}/material-prices`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MATERIAL_DATA_PREFIX}/material-`) ||
      pathname.startsWith(`${href}/`)
    );
  }

  if (href === `${MATERIAL_DATA_PREFIX}/equipment-products`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MATERIAL_DATA_PREFIX}/equipment-`) ||
      pathname.startsWith(`${href}/`)
    );
  }

  if (href === `${MATERIAL_DATA_PREFIX}/footing-prices`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MATERIAL_DATA_PREFIX}/footing-`) ||
      pathname.startsWith(`${href}/`)
    );
  }

  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isBackofficeNavSectionActive(pathname: string, sectionId: BackofficeSectionId) {
  const section = BACKOFFICE_NAV_SECTIONS.find((item) => item.id === sectionId);
  if (!section) return false;
  return section.links.some((link) => isBackofficeNavLinkActive(pathname, link));
}
