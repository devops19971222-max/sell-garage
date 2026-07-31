"use client";

import { IconLayoutGrid } from "@/components/admin/admin-icons";
import {
  BACKOFFICE_NAV_SECTIONS,
  isBackofficeNavLinkActive,
  isBackofficeNavSectionActive,
  type BackofficeNavLink,
  type BackofficeNavSection,
} from "@/components/layout/backoffice-nav";
import type { BackofficeSectionId } from "@/lib/backoffice-sections";
import { getBackofficeSection } from "@/lib/backoffice-sections";
import { cn } from "@/lib/utils";
import { PortalBrandMark } from "@/components/brand/portal-brand-mark";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type BackofficeSidebarProps = {
  open: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
};

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={cn("h-4 w-4 shrink-0 transition-transform duration-200", expanded && "rotate-180")}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden
    >
      <path
        d="m5 8 5 4 5-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SidebarToggleIcon({ open }: { open: boolean }) {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" aria-hidden>
      {open ? (
        <path
          d="M12.5 5 7.5 10l5 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M7.5 5 12.5 10l-5 5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function SidebarLink({
  link,
  active,
  onNavigate,
}: {
  link: BackofficeNavLink;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = link.icon;

  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className={cn("backoffice-sidebar-link", active && "backoffice-sidebar-link-active")}
      aria-current={active ? "page" : undefined}
    >
      {Icon ? <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" /> : null}
      <span className="truncate">{link.label}</span>
    </Link>
  );
}

function SidebarSection({
  section,
  expanded,
  onToggle,
  pathname,
  onNavigate,
}: {
  section: BackofficeNavSection;
  expanded: boolean;
  onToggle: () => void;
  pathname: string;
  onNavigate?: () => void;
}) {
  const sectionActive = isBackofficeNavSectionActive(pathname, section.id);
  const SectionIcon = section.icon;

  return (
    <div className={cn("backoffice-sidebar-section", sectionActive && "is-active")}>
      <button
        type="button"
        className={cn("backoffice-sidebar-section-toggle", sectionActive && "is-active")}
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="backoffice-sidebar-section-icon">
            {SectionIcon ? <SectionIcon className="h-4 w-4" /> : null}
          </span>
          <span className="min-w-0 flex-1">
            <span className="backoffice-sidebar-section-eyebrow">{section.eyebrow}</span>
            <span className="backoffice-sidebar-section-label">{section.label}</span>
          </span>
        </span>
        <ChevronIcon expanded={expanded} />
      </button>

      {expanded ? (
        <div className="backoffice-sidebar-section-links">
          <p className="backoffice-sidebar-section-description">{section.description}</p>
          {section.links.map((link) => (
            <SidebarLink
              key={link.href}
              link={link}
              active={isBackofficeNavLinkActive(pathname, link)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BackofficeSidebar({ open, onToggle, onNavigate }: BackofficeSidebarProps) {
  const pathname = usePathname();
  const activeSection = getBackofficeSection(pathname);

  const [expandedSections, setExpandedSections] = useState<Record<BackofficeSectionId, boolean>>({
    "material-data": activeSection === "material-data",
    "logic-test": activeSection === "logic-test",
    portal: activeSection === "portal",
    history: activeSection === "history",
  });

  useEffect(() => {
    setExpandedSections({
      "material-data": activeSection === "material-data",
      "logic-test": activeSection === "logic-test",
      portal: activeSection === "portal",
      history: activeSection === "history",
    });
  }, [activeSection]);

  function toggleSection(sectionId: BackofficeSectionId) {
    setExpandedSections((current) => {
      const isOpen = current[sectionId];

      if (isOpen) {
        return {
          "material-data": false,
          "logic-test": false,
          portal: false,
          history: false,
        };
      }

      return {
        "material-data": sectionId === "material-data",
        "logic-test": sectionId === "logic-test",
        portal: sectionId === "portal",
        history: sectionId === "history",
      };
    });
  }

  function handleNavigate() {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      onNavigate?.();
    }
  }

  return (
    <>
      <div
        className={cn("backoffice-sidebar-backdrop", open && "is-open")}
        onClick={onToggle}
        aria-hidden="true"
      />

      <aside
        id="backoffice-sidebar"
        className={cn("backoffice-sidebar", open && "is-open")}
        aria-label="Back office navigation"
        aria-hidden={!open}
      >
        <div className="backoffice-sidebar-top">
          <div className="backoffice-sidebar-brand-wrap">
            <Link href="/backoffice" className="backoffice-sidebar-brand" onClick={handleNavigate}>
              <PortalBrandMark size="md" />
              <div className="min-w-0 flex-1">
                <p className="backoffice-sidebar-brand-eyebrow">Back office</p>
                <p className="backoffice-sidebar-brand-title">NextSpan Quoter</p>
                <p className="backoffice-sidebar-brand-copy">Carport sales, quoting, and catalog</p>
              </div>
            </Link>

            <button
              type="button"
              className="backoffice-sidebar-toggle"
              onClick={onToggle}
              aria-expanded={open}
              aria-controls="backoffice-sidebar"
              aria-label="Hide sidebar"
            >
              <SidebarToggleIcon open={open} />
            </button>
          </div>
        </div>

        <nav className="backoffice-sidebar-nav">
          <div className="backoffice-sidebar-home-link">
            <Link
              href="/backoffice"
              onClick={handleNavigate}
              className={cn(
                "backoffice-sidebar-link",
                (pathname === "/backoffice" || pathname === "/backoffice/") &&
                  "backoffice-sidebar-link-active",
              )}
              aria-current={pathname === "/backoffice" ? "page" : undefined}
            >
              <IconLayoutGrid className="h-[1.125rem] w-[1.125rem] shrink-0" />
              <span className="truncate">Dashboard</span>
            </Link>
          </div>

          {BACKOFFICE_NAV_SECTIONS.map((section) => (
            <SidebarSection
              key={section.id}
              section={section}
              expanded={expandedSections[section.id]}
              onToggle={() => toggleSection(section.id)}
              pathname={pathname}
              onNavigate={handleNavigate}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
