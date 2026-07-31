"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

function isSigningCompletePath(pathname: string) {
  return /^\/quotes\/[^/]+\/signing-complete\/?$/.test(pathname);
}

/**
 * Renders portal chrome normally, but strips header/footer for the
 * SignNow redirect page so the iframe never flashes the dashboard.
 */
export function PortalBareShell({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const bare = isSigningCompletePath(pathname);

  if (bare) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
