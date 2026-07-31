import type { Metadata } from "next";
import { PortalLayoutShell } from "@/components/portal/portal-layout-shell";
import { PortalPageLoading } from "@/components/portal/portal-page-loading";
import { PortalToastProvider } from "@/components/portal/portal-toast";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "NextSpan · Premium Carports",
  description:
    "Design, engineer, manufacture, and install premium carports for solar EPCs and General Contractors.",
};

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <PortalToastProvider>
      <Suspense fallback={<PortalPageLoading />}>
        <PortalLayoutShell>{children}</PortalLayoutShell>
      </Suspense>
    </PortalToastProvider>
  );
}
