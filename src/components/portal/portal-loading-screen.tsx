import { PortalLoadingLogo } from "@/components/brand/portal-loading-logo";

type PortalLoadingScreenProps = {
  title?: string;
  detail?: string;
};

export function PortalLoadingScreen({
  title = "Loading",
  detail = "Preparing your NextSpan experience",
}: PortalLoadingScreenProps) {
  return (
    <div className="portal-loading-screen" role="status" aria-live="polite" aria-busy="true">
      <div className="portal-loading-core">
        <div className="portal-loading-spinner" aria-hidden>
          <span className="portal-loading-spinner-ring" />
          <span className="portal-loading-spinner-ring portal-loading-spinner-ring--delayed" />
          <span className="portal-loading-spinner-hub">
            <PortalLoadingLogo size="sm" className="portal-loading-logo" />
          </span>
        </div>

        <div className="portal-loading-copy">
          <p className="portal-loading-eyebrow">NextSpan Structures</p>
          <p className="portal-loading-title">
            {title}
            <span className="portal-loading-dots" aria-hidden>
              <span />
              <span />
              <span />
            </span>
          </p>
          <p className="portal-loading-detail">{detail}</p>
        </div>

        <div className="portal-loading-track" aria-hidden>
          <span className="portal-loading-track-fill" />
        </div>
      </div>
    </div>
  );
}
