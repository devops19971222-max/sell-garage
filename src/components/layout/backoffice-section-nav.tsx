"use client";

import { BACKOFFICE_SECTIONS, getBackofficeSection } from "@/lib/backoffice-sections";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function BackofficeSectionNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const activeSection = getBackofficeSection(pathname);

  return (
    <nav
      className={cn(
        "flex items-center gap-1 overflow-x-auto rounded-xl border border-line/80 bg-surface/60 p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      aria-label="Back office sections"
    >
      {BACKOFFICE_SECTIONS.map((section) => {
        const active = activeSection === section.id;

        return (
          <Link
            key={section.id}
            href={section.defaultPath}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 text-xs font-normal tracking-wide uppercase transition sm:px-4 sm:text-sm sm:normal-case sm:tracking-normal",
              active
                ? "bg-accent text-white shadow-sm"
                : "text-muted hover:bg-surface-raised hover:text-paper",
            )}
            aria-current={active ? "page" : undefined}
          >
            <span className="hidden sm:inline">{section.label}</span>
            <span className="sm:hidden">{section.shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
