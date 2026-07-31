import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline · NextSpan",
  description: "You appear to be offline. Reconnect to continue quoting with NextSpan.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="portal-offline-page">
      <div className="portal-offline-card">
        <p className="portal-offline-eyebrow">NextSpan</p>
        <h1 className="portal-offline-title">You&apos;re offline</h1>
        <p className="portal-offline-lead">
          This device can&apos;t reach NextSpan right now. Check your connection, then try again.
          Quotes and live chat need a network connection.
        </p>
        <div className="portal-offline-actions">
          <Link href="/" className="portal-btn-primary">
            Try home
          </Link>
          <Link href="/carports" className="portal-btn-ghost">
            Browse carports
          </Link>
        </div>
      </div>
    </main>
  );
}
