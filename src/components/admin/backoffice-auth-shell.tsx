import { PortalImage } from "@/components/portal/portal-image";
import { BackofficeAuthAmbient } from "@/components/admin/backoffice-auth-ambient";
import type { ReactNode } from "react";

type BackofficeAuthShellProps = {
  children: ReactNode;
};

export function BackofficeAuthShell({ children }: BackofficeAuthShellProps) {
  return (
    <div className="backoffice-auth-shell">
      <div className="backoffice-auth-backdrop" aria-hidden>
        <PortalImage
          src="/images/carport-hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="absolute inset-0"
        />
        <div className="backoffice-auth-backdrop-overlay" />
        <BackofficeAuthAmbient />
      </div>

      <div className="backoffice-auth-hero hidden lg:flex">
        <div className="backoffice-auth-visual-copy">
          <span className="backoffice-auth-eyebrow">NextSpan</span>
          <p className="backoffice-auth-quote">
            Precision engineering tools for quotes, pricing, and project operations.
          </p>
          <ul className="backoffice-auth-features">
            <li>Quote &amp; pricing engine</li>
            <li>Master data management</li>
            <li>Internal operations only</li>
          </ul>
        </div>
      </div>

      <div className="backoffice-auth-panel">
        <div className="backoffice-auth-panel-scrim" aria-hidden />
        <div className="backoffice-auth-panel-inner">{children}</div>
      </div>
    </div>
  );
}
