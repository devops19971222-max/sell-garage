import { PortalBareShell } from "@/components/portal/portal-bare-shell";
import { PortalChatDesktopNotifications } from "@/components/portal/portal-chat-desktop-notifications";
import { PortalFooter } from "@/components/portal/portal-footer";
import { PortalHeader } from "@/components/portal/portal-header";
import { PortalIosInstallHint } from "@/components/portal/portal-ios-install-hint";
import { PortalNavigationProvider } from "@/components/portal/portal-navigation-loader";
import { PortalThemeProvider } from "@/components/portal/portal-theme-provider";
import { getPortalUser } from "@/lib/portal-auth";

export async function PortalLayoutShell({ children }: { children: React.ReactNode }) {
  const user = await getPortalUser();

  return (
    <PortalThemeProvider>
      <PortalNavigationProvider isAuthenticated={Boolean(user)}>
        <div className="portal-shell flex min-h-screen flex-col">
          <PortalBareShell
            header={<PortalHeader user={user} />}
            footer={<PortalFooter />}
          >
            {children}
          </PortalBareShell>
          <PortalIosInstallHint />
        </div>
        {user ? <PortalChatDesktopNotifications /> : null}
      </PortalNavigationProvider>
    </PortalThemeProvider>
  );
}
