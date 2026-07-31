import { BackofficeBackgroundGate } from "@/components/layout/backoffice-background-gate";
import { BackofficeLayoutGate } from "@/components/layout/backoffice-layout-gate";

export const dynamic = "force-dynamic";

export default function BackofficeRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="app-shell-bg relative min-h-screen">
      <BackofficeBackgroundGate />
      <BackofficeLayoutGate>{children}</BackofficeLayoutGate>
    </div>
  );
}
