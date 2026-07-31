"use client";

import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import {
  BACKOFFICE_NAV_SECTIONS,
  isBackofficeNavLinkActive,
} from "@/components/layout/backoffice-nav";
import { BackofficeInquiryNotifications } from "@/components/layout/backoffice-inquiry-notifications";
import { BackofficeThemeToggle } from "@/components/layout/backoffice-theme-toggle";
import { getBackofficePageMeta } from "@/lib/backoffice-page-meta";
import { getBackofficeSection } from "@/lib/backoffice-sections";
import { usePathname } from "next/navigation";

type BackofficeHeadBarProps = {
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
};

function SidebarToggleIcon({ open }: { open: boolean }) {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden>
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

export function BackofficeHeadBar({ sidebarOpen, onSidebarToggle }: BackofficeHeadBarProps) {
  const pathname = usePathname();
  const sectionId = getBackofficeSection(pathname);
  const section = BACKOFFICE_NAV_SECTIONS.find((item) => item.id === sectionId);
  const activeLink = section?.links.find((link) => isBackofficeNavLinkActive(pathname, link));
  const isDashboard = pathname === "/backoffice" || pathname === "/backoffice/";
  const pageMeta = getBackofficePageMeta(pathname);
  const pageTitle = pageMeta?.title ?? activeLink?.label ?? section?.label ?? "NextSpan Quoter";
  const eyebrow = isDashboard ? "Overview" : (section?.eyebrow ?? "Back office");
  const description = pageMeta?.description;

  return (
    <header className="backoffice-head-bar">
      <div className="backoffice-head-bar-inner">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className={sidebarOpen ? "backoffice-head-bar-toggle is-open" : "backoffice-head-bar-toggle"}
            onClick={onSidebarToggle}
            aria-expanded={sidebarOpen}
            aria-controls="backoffice-sidebar"
            aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          >
            <SidebarToggleIcon open={sidebarOpen} />
          </button>

          <div className="backoffice-head-bar-copy min-w-0">
            <p className="backoffice-head-bar-eyebrow">{eyebrow}</p>
            <h1 className="backoffice-head-bar-title truncate">{pageTitle}</h1>
            {description ? (
              <p className="backoffice-head-bar-description">{description}</p>
            ) : null}
          </div>
        </div>

        <div className="backoffice-head-bar-actions">
          <BackofficeInquiryNotifications />
          <BackofficeThemeToggle />
          <AdminLogoutButton />
        </div>
      </div>
    </header>
  );
}
