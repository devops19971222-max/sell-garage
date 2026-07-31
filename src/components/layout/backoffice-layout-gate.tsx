"use client";

import { BackofficeShell } from "@/components/layout/backoffice-shell";
import { BackofficeThemeProvider } from "@/components/layout/backoffice-theme-provider";
import { usePathname } from "next/navigation";

function shouldUseBackofficeShell(pathname: string) {
  if (pathname === "/backoffice/login") return false;
  if (pathname.includes("/preview")) return false;
  return pathname.startsWith("/backoffice");
}

export function BackofficeLayoutGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <BackofficeThemeProvider>
      {!shouldUseBackofficeShell(pathname) ? (
        <div className="relative z-10">{children}</div>
      ) : (
        <div className="relative z-10">
          <BackofficeShell>{children}</BackofficeShell>
        </div>
      )}
    </BackofficeThemeProvider>
  );
}
