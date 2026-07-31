"use client";

import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { BackofficeSectionNav } from "@/components/layout/backoffice-section-nav";
import { PortalBrand } from "@/components/layout/portal-brand";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: `${LOGIC_TEST_PREFIX}/quotes`, label: "Test quotes" },
  { href: `${LOGIC_TEST_PREFIX}/quotes/new`, label: "New test quote", cta: true },
  { href: `${LOGIC_TEST_PREFIX}/labor`, label: "Labor" },
  { href: `${LOGIC_TEST_PREFIX}/material`, label: "Material" },
  { href: `${LOGIC_TEST_PREFIX}/footings`, label: "Footings" },
  { href: `${LOGIC_TEST_PREFIX}/equipment`, label: "Equipment" },
  { href: `${LOGIC_TEST_PREFIX}/configurator`, label: "Configurator" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === `${LOGIC_TEST_PREFIX}/quotes`) {
    return (
      pathname === href ||
      (pathname.startsWith(`${LOGIC_TEST_PREFIX}/quotes/`) &&
        !pathname.startsWith(`${LOGIC_TEST_PREFIX}/quotes/new`))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BackofficeHeader() {
  const pathname = usePathname();

  return (
    <header className="portal-shell-header sticky top-0 z-40 mb-6">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-3 pt-3">
          <BackofficeSectionNav />
        </div>
        <div className="flex h-[4.5rem] items-center gap-3 lg:gap-6">
          <PortalBrand
            eyebrow="Back office"
            title="Logic Test"
            href={`${LOGIC_TEST_PREFIX}/quotes`}
          />

          <div className="hidden h-8 w-px shrink-0 bg-gradient-to-b from-transparent via-line to-transparent md:block" />

          <nav
            className="portal-nav-track flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto pb-px [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Logic test navigation"
          >
            {links.map((link) => {
              const active = isActive(pathname, link.href);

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
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <AdminLogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
