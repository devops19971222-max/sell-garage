"use client";

import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import {
  IconAnchor,
  IconDatabase,
  IconLayoutGrid,
  IconPackage,
  IconSettings,
  IconTruck,
  IconUsers,
} from "@/components/admin/admin-icons";
import { BackofficeSectionNav } from "@/components/layout/backoffice-section-nav";
import { PortalBrand } from "@/components/layout/portal-brand";
import { MATERIAL_DATA_PREFIX } from "@/lib/backoffice-sections";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

const MASTER_PREFIX = MATERIAL_DATA_PREFIX;

const links: Array<{
  href: string;
  label: string;
  exact?: boolean;
  icon: ComponentType<{ className?: string }>;
}> = [
  { href: MASTER_PREFIX, label: "Overview", exact: true, icon: IconLayoutGrid },
  { href: `${MASTER_PREFIX}/material-prices`, label: "Material", icon: IconPackage },
  { href: `${MASTER_PREFIX}/labor-roles`, label: "Labor", icon: IconUsers },
  { href: `${MASTER_PREFIX}/footing-prices`, label: "Footings", icon: IconAnchor },
  { href: `${MASTER_PREFIX}/equipment-products`, label: "Equipment", icon: IconTruck },
  { href: `${MASTER_PREFIX}/settings`, label: "Settings", icon: IconSettings },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (href === `${MASTER_PREFIX}/labor-roles`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MASTER_PREFIX}/labor-`) ||
      pathname.startsWith(`${href}/`)
    );
  }
  if (href === `${MASTER_PREFIX}/material-prices`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MASTER_PREFIX}/material-`) ||
      pathname.startsWith(`${href}/`)
    );
  }
  if (href === `${MASTER_PREFIX}/equipment-products`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MASTER_PREFIX}/equipment-`) ||
      pathname.startsWith(`${href}/`)
    );
  }
  if (href === `${MASTER_PREFIX}/footing-prices`) {
    return (
      pathname === href ||
      pathname.startsWith(`${MASTER_PREFIX}/footing-`) ||
      pathname.startsWith(`${href}/`)
    );
  }
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShellHeader() {
  const pathname = usePathname();

  return (
    <header className="portal-shell-header sticky top-0 z-40">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pt-3 pb-1">
          <BackofficeSectionNav />
        </div>
        <div className="flex h-[4.5rem] items-center gap-3 lg:gap-6">
          <PortalBrand
            eyebrow="Back office"
            title="Material Data"
            href={MASTER_PREFIX}
          />

          <div className="hidden h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-line to-transparent lg:block" />

          <nav
            className="portal-nav-track flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto pb-px [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Material data sections"
          >
            {links.map((link) => {
              const active = isActive(pathname, link.href, link.exact);
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "portal-nav-link shrink-0",
                    active && "portal-nav-link-active",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-white opacity-100" : "text-muted opacity-80",
                    )}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <span className="portal-header-badge hidden md:inline-flex">
              <IconDatabase className="h-3.5 w-3.5" />
              Material data
            </span>
            <div className="hidden h-6 w-px bg-line/80 sm:block" />
            <AdminLogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
