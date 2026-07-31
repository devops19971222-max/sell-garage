"use client";

import { AppShellBackground } from "@/components/layout/app-shell-background";
import { usePathname } from "next/navigation";

export function BackofficeBackgroundGate() {
  const pathname = usePathname();

  if (pathname === "/backoffice/login") {
    return null;
  }

  return <AppShellBackground variant="admin" />;
}
