import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PortalServiceWorkerRegister } from "@/components/portal/portal-service-worker-register";
import {
  BACKOFFICE_THEME_ATTRIBUTE,
  BACKOFFICE_THEME_STORAGE_KEY,
} from "@/lib/backoffice-theme";
import {
  PORTAL_THEME_ATTRIBUTE,
  PORTAL_THEME_STORAGE_KEY,
} from "@/lib/portal-theme";
import { cn } from "@/lib/utils";
import { headers } from "next/headers";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NextSpan · Carport Quoter",
  description:
    "Enterprise solar carport quoting — customer portal and internal back office.",
  applicationName: "NextSpan",
  appleWebApp: {
    capable: true,
    title: "NextSpan",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/nextspan-mark.png", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0f12" },
  ],
  colorScheme: "dark light",
};

const backofficeThemeBootScript = `
(function () {
  try {
    var key = ${JSON.stringify(BACKOFFICE_THEME_STORAGE_KEY)};
    var attr = ${JSON.stringify(BACKOFFICE_THEME_ATTRIBUTE)};
    var stored = localStorage.getItem(key);
    var theme = stored === "light" || stored === "dark" ? stored : "dark";
    document.documentElement.setAttribute(attr, theme);
  } catch (e) {
    // Intentional: localStorage can throw in private mode / blocked storage; keep FOUC boot silent.
  }
})();
`;

const portalThemeBootScript = `
(function () {
  try {
    var key = ${JSON.stringify(PORTAL_THEME_STORAGE_KEY)};
    var attr = ${JSON.stringify(PORTAL_THEME_ATTRIBUTE)};
    var stored = localStorage.getItem(key);
    var theme = stored === "light" || stored === "dark" ? stored : "light";
    document.documentElement.setAttribute(attr, theme);
  } catch (e) {
    // Intentional: localStorage can throw in private mode / blocked storage; keep FOUC boot silent.
  }
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const isPortalRoute = headerStore.get("x-portal-route") === "1";
  const isBackofficeRoute = headerStore.get("x-backoffice-route") === "1";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "bg-ink",
        geistSans.variable,
        geistMono.variable,
        isPortalRoute && "portal-route",
        isBackofficeRoute && "backoffice-route",
      )}
    >
      <body
        className={cn(
          "min-h-screen font-sans antialiased",
          isPortalRoute && "portal-route",
          isBackofficeRoute && "backoffice-route",
        )}
      >
        {isBackofficeRoute ? (
          <Script id="backoffice-theme-boot" strategy="beforeInteractive">
            {backofficeThemeBootScript}
          </Script>
        ) : null}
        {isPortalRoute ? (
          <Script id="portal-theme-boot" strategy="beforeInteractive">
            {portalThemeBootScript}
          </Script>
        ) : null}
        {children}
        <PortalServiceWorkerRegister />
      </body>
    </html>
  );
}
