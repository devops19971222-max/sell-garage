export type PortalLoadingCopy = {
  title: string;
  detail: string;
};

const DEFAULT_LOADING_COPY: PortalLoadingCopy = {
  title: "Loading",
  detail: "Preparing your NextSpan experience",
};

/** More specific paths must be checked before prefixes. */
export function getPortalLoadingCopy(pathname: string): PortalLoadingCopy {
  if (/^\/carports\/[^/]+\/build\/?$/.test(pathname)) {
    return {
      title: "Loading configurator",
      detail: "Preparing your build workspace",
    };
  }

  if (pathname === "/carports" || pathname.startsWith("/carports/")) {
    return {
      title: "Loading carports",
      detail: "Fetching product lines",
    };
  }

  if (pathname === "/projects" || pathname.startsWith("/projects/")) {
    return {
      title: "Loading projects",
      detail: "Fetching your portfolio",
    };
  }

  if (pathname === "/quotes" || pathname.startsWith("/quotes/")) {
    return {
      title: "Loading quotes",
      detail: "Fetching your workspace",
    };
  }

  if (pathname === "/about") {
    return {
      title: "Loading about",
      detail: "Preparing company information",
    };
  }

  if (pathname === "/contact") {
    return {
      title: "Loading contact",
      detail: "Preparing contact information",
    };
  }

  if (pathname === "/profile" || pathname.startsWith("/profile/")) {
    return {
      title: "Loading profile",
      detail: "Preparing your account",
    };
  }

  if (pathname === "/") {
    return {
      title: "Loading home",
      detail: "Preparing your NextSpan experience",
    };
  }

  return DEFAULT_LOADING_COPY;
}
