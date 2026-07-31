"use client";

import { PortalLoadingOverlay } from "@/components/portal/portal-loading-overlay";
import {
  getPortalLoadingCopy,
  type PortalLoadingCopy,
} from "@/constants/portal-loading-copy";
import { usePathname, useSearchParams } from "next/navigation";
import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

const PROTECTED_PATHS = ["/quotes", "/profile"];

type PortalNavigationContextValue = {
  startNavigation: (destinationPath?: string) => void;
  beginRouteLoading: () => void;
  endRouteLoading: () => void;
  isNavigating: boolean;
};

const PortalNavigationContext = createContext<PortalNavigationContextValue | null>(null);

export function usePortalNavigationState() {
  return useContext(PortalNavigationContext);
}

function isProtectedPath(pathname: string) {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isSameLocation(href: string, pathname: string, search: string) {
  try {
    const url = new URL(href, window.location.origin);
    const currentSearch = search ? `?${search}` : "";
    return url.pathname === pathname && url.search === currentSearch;
  } catch {
    return true;
  }
}

function isInAppNavigationLink(href: string) {
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    return !url.pathname.startsWith("/api/");
  } catch {
    return false;
  }
}

function getNavigationDestination(
  event: MouseEvent,
  pathname: string,
  search: string,
  isAuthenticated: boolean,
): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

  const target = event.target;
  if (!(target instanceof Element)) return null;

  const anchor = target.closest("a");
  if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
    return null;
  }

  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return null;
  }

  if (!isInAppNavigationLink(href)) return null;

  const currentSearch = search ? `?${search}` : "";
  if (isSameLocation(href, pathname, currentSearch)) return null;

  let destinationPath: string;
  try {
    destinationPath = new URL(href, window.location.origin).pathname;
  } catch {
    return null;
  }

  if (!isAuthenticated && isProtectedPath(destinationPath)) return null;

  return destinationPath;
}

function PortalNavigationLoaderInner({
  children,
  isAuthenticated,
}: {
  children: ReactNode;
  isAuthenticated: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [linkNavigating, setLinkNavigating] = useState(false);
  const [routeLoadingCount, setRouteLoadingCount] = useState(0);
  const [loadingCopy, setLoadingCopy] = useState<PortalLoadingCopy>(() =>
    getPortalLoadingCopy(pathname),
  );
  const linkNavigatingRef = useRef(false);

  useEffect(() => {
    linkNavigatingRef.current = linkNavigating;
  }, [linkNavigating]);

  const startNavigation = useCallback((destinationPath?: string) => {
    setLoadingCopy(getPortalLoadingCopy(destinationPath ?? pathname));
    setLinkNavigating(true);
  }, [pathname]);

  const beginRouteLoading = useCallback(() => {
    // Keep click-time destination copy until the URL commits.
    if (!linkNavigatingRef.current) {
      setLoadingCopy(getPortalLoadingCopy(pathname));
    }
    setRouteLoadingCount((count) => count + 1);
  }, [pathname]);

  const endRouteLoading = useCallback(() => {
    setRouteLoadingCount((count) => Math.max(0, count - 1));
  }, []);

  // Clear link pending on URL commit; routeLoadingCount keeps overlay until loading.tsx unmounts.
  useEffect(() => {
    setLinkNavigating(false);
  }, [pathname, search]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const destination = getNavigationDestination(event, pathname, search, isAuthenticated);
      if (destination) startNavigation(destination);
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname, search, startNavigation, isAuthenticated]);

  const isNavigating = linkNavigating || routeLoadingCount > 0;

  const value = useMemo(
    () => ({ startNavigation, beginRouteLoading, endRouteLoading, isNavigating }),
    [startNavigation, beginRouteLoading, endRouteLoading, isNavigating],
  );

  return (
    <PortalNavigationContext.Provider value={value}>
      {children}
      {isNavigating ? (
        <PortalLoadingOverlay title={loadingCopy.title} detail={loadingCopy.detail} />
      ) : null}
    </PortalNavigationContext.Provider>
  );
}

export function PortalNavigationProvider({
  children,
  isAuthenticated,
}: {
  children: ReactNode;
  isAuthenticated: boolean;
}) {
  return (
    <Suspense fallback={null}>
      <PortalNavigationLoaderInner isAuthenticated={isAuthenticated}>
        {children}
      </PortalNavigationLoaderInner>
    </Suspense>
  );
}

export function usePortalNavigation() {
  const context = useContext(PortalNavigationContext);
  if (!context) {
    throw new Error("usePortalNavigation must be used within PortalNavigationProvider");
  }
  return context;
}
