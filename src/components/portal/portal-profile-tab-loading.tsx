import { cn } from "@/lib/utils";

type PortalProfileTabLoadingProps = {
  tab?: "info" | "quotes" | "messages";
  className?: string;
};

export function PortalProfileTabLoading({ tab = "info", className }: PortalProfileTabLoadingProps) {
  const loadingLabel =
    tab === "quotes"
      ? "Loading accepted quotes…"
      : tab === "messages"
        ? "Loading messages…"
        : "Loading account settings…";

  return (
    <div
      className={cn("portal-profile-tab-loading", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading profile content"
    >
      <div className="portal-profile-tab-loading-spinner" aria-hidden />
      <p className="portal-profile-tab-loading-text">{loadingLabel}</p>

      <div className="portal-profile-tab-loading-skeleton" aria-hidden>
        {tab === "info" ? (
          <div className="portal-profile-tab-loading-grid">
            <div className="portal-skeleton-bar portal-profile-tab-loading-card" />
            <div className="portal-skeleton-bar portal-profile-tab-loading-card" />
          </div>
        ) : tab === "messages" ? (
          <div className="portal-profile-tab-loading-grid">
            <div className="portal-skeleton-bar portal-profile-tab-loading-card" />
            <div className="portal-skeleton-bar portal-profile-tab-loading-card" />
          </div>
        ) : (
          <>
            <div className="portal-skeleton-bar portal-profile-tab-loading-row" />
            <div className="portal-skeleton-bar portal-profile-tab-loading-row" />
          </>
        )}
      </div>
    </div>
  );
}
