"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminSubnavLink = {
  href: string;
  label: string;
};

export function AdminSubnav({
  links,
  ariaLabel,
  variant = "standalone",
}: {
  links: AdminSubnavLink[];
  ariaLabel: string;
  variant?: "standalone" | "workspace";
}) {
  const pathname = usePathname();

  return (
    <nav
      className={variant === "workspace" ? "admin-subnav admin-subnav--workspace" : "admin-subnav"}
      aria-label={ariaLabel}
    >
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`admin-subnav-link${active ? " is-active" : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
