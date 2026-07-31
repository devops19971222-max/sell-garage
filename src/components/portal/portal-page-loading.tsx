"use client";

import { PortalLoadingScreen } from "@/components/portal/portal-loading-screen";
import { usePortalNavigationState } from "@/components/portal/portal-navigation-loader";
import { getPortalLoadingCopy } from "@/constants/portal-loading-copy";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/**
 * Route-level loader: same overlay markup as PortalLoadingOverlay (SSR-safe),
 * and registers with the navigation provider so client navigations stay continuous.
 */
export function PortalPageLoading() {
  const pathname = usePathname();
  const navigation = usePortalNavigationState();
  const beginRouteLoading = navigation?.beginRouteLoading;
  const endRouteLoading = navigation?.endRouteLoading;
  const copy = getPortalLoadingCopy(pathname);
  const insideShell = Boolean(beginRouteLoading);

  useLayoutEffect(() => {
    if (!beginRouteLoading || !endRouteLoading) return;
    beginRouteLoading();
    return () => endRouteLoading();
  }, [beginRouteLoading, endRouteLoading]);

  return (
    <div
      className={cn(
        "portal-loading-overlay",
        !insideShell && "portal-loading-overlay--full",
      )}
    >
      <PortalLoadingScreen title={copy.title} detail={copy.detail} />
    </div>
  );
}
