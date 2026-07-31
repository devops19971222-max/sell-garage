import { PortalHeroBrand } from "@/components/brand/portal-hero-brand";
import { PORTAL_NAV_LINKS } from "@/constants/portal-nav";
import Link from "next/link";

function SocialIcon({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <a href="#" className="portal-social-link" aria-label={label}>
      {children}
    </a>
  );
}

export function PortalFooter() {
  return (
    <footer className="portal-footer mt-auto">
      <div className="portal-footer-inner mx-auto max-w-6xl py-12">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <PortalHeroBrand className="portal-footer-brand" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--portal-text-muted)]">
              Engineered solar carports for commercial sites, design through installation.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Footer">
            {PORTAL_NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="portal-footer-link">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="portal-footer-bottom mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-[var(--portal-text-muted)]">
            © {new Date().getFullYear()} NextSpan. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <SocialIcon label="Facebook">
              <svg viewBox="0 0 24 24" aria-hidden>
                <circle cx="12" cy="12" r="12" fill="#1877F2" />
                <path
                  d="M13.5 8.5H15V6.2h-1.5c-1.8 0-2.9 1.1-2.9 3v1.3H9v2.3h1.6V18h2.4v-5.9h1.7l.3-2.3H12.9V9c0-.7.2-1.1 1.1-1.1Z"
                  fill="#fff"
                />
              </svg>
            </SocialIcon>
            <SocialIcon label="LinkedIn">
              <svg viewBox="0 0 24 24" aria-hidden>
                <circle cx="12" cy="12" r="12" fill="#0A66C2" />
                <path
                  d="M8.2 10.2v5.8H6V10.2h2.2Zm-1.1-3.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6ZM18 16h-2.2v-2.8c0-.7-.3-1.2-1-1.2-.5 0-.8.3-1 1-.1.2-.1.5-.1.8V16H11.5v-5.8h2.1v.8c.3-.6.9-1 1.7-1 1.2 0 2 0.8 2 2.3V16Z"
                  fill="#fff"
                />
              </svg>
            </SocialIcon>
            <SocialIcon label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden>
                <defs>
                  <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F58529" />
                    <stop offset="50%" stopColor="#DD2A7B" />
                    <stop offset="100%" stopColor="#8134AF" />
                  </linearGradient>
                </defs>
                <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
                <rect
                  x="6.5"
                  y="6.5"
                  width="11"
                  height="11"
                  rx="3"
                  stroke="#fff"
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle cx="12" cy="12" r="2.5" stroke="#fff" strokeWidth="1.5" fill="none" />
                <circle cx="16.2" cy="7.8" r="1" fill="#fff" />
              </svg>
            </SocialIcon>
          </div>
        </div>
      </div>
    </footer>
  );
}
