import { PortalImage } from "@/components/portal/portal-image";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import type { ReactNode } from "react";

type PortalAuthShellProps = {
  title?: string;
  description?: string;
  children: ReactNode;
  /** Optional left visual copy (replaces the default NextSpan quote). */
  aside?: ReactNode;
  /** Optional content above the form title (e.g. already-registered CTA). */
  panelHeader?: ReactNode;
};

export function PortalAuthShell({
  title,
  description,
  children,
  aside,
  panelHeader,
}: PortalAuthShellProps) {
  return (
    <div className={aside ? "portal-auth-shell portal-auth-shell--register" : "portal-auth-shell"}>
      <div className="portal-auth-visual hidden lg:block">
        <PortalImage
          src={PORTAL_IMAGES.hero}
          alt=""
          fill
          priority
          sizes="50vw"
          className="absolute inset-0"
        />
        <div
          className={
            aside
              ? "portal-auth-visual-overlay portal-auth-visual-overlay--register"
              : "portal-auth-visual-overlay"
          }
          aria-hidden
        />
        <div
          className={
            aside ? "portal-auth-visual-copy portal-auth-visual-copy--centered" : "portal-auth-visual-copy"
          }
        >
          {aside ?? (
            <>
              <span className="portal-eyebrow portal-eyebrow-light">NextSpan</span>
              <p className="portal-auth-quote">
                Premium solar carports engineered, manufactured, and delivered for commercial
                excellence.
              </p>
            </>
          )}
        </div>
      </div>

      <div className={aside ? "portal-auth-panel portal-auth-panel--register" : "portal-auth-panel"}>
        <div className="portal-auth-panel-inner">
          {panelHeader}
          {title ? <h1 className="portal-auth-title">{title}</h1> : null}
          {description ? <p className="portal-auth-description">{description}</p> : null}
          {children}
        </div>
      </div>
    </div>
  );
}
