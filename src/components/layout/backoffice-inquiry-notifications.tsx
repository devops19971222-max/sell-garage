"use client";

import { IconBell } from "@/components/admin/admin-icons";
import { Button } from "@/components/ui/button";
import { PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type NotificationItem = {
  id: string;
  name: string;
  subject: string;
  createdAt: string;
  createdAtLabel: string;
};

type NotificationsPayload = {
  unreadCount: number;
  recent: NotificationItem[];
};

const POLL_MS = 10_000;
const INQUIRIES_HREF = `${PORTAL_MGMT_PREFIX}/inquiries`;

export function BackofficeInquiryNotifications() {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recent, setRecent] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/backoffice/inquiries/notifications", {
        cache: "no-store",
      });
      if (!response.ok) return;
      const body = (await response.json()) as NotificationsPayload;
      setUnreadCount(body.unreadCount ?? 0);
      setRecent(Array.isArray(body.recent) ? body.recent : []);
    } catch {
      // Ignore transient network errors; next poll will retry.
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
    const timer = window.setInterval(() => {
      void loadNotifications();
    }, POLL_MS);

    function onVisible() {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    }

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [loadNotifications, pathname]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const badgeLabel = unreadCount > 9 ? "9+" : String(unreadCount);

  return (
    <div ref={rootRef} className="backoffice-inquiry-notifications">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="backoffice-inquiry-notifications-trigger relative border border-line/70 bg-surface/50 text-paper-dk hover:border-line-strong hover:bg-surface-raised hover:text-paper"
        onClick={() => {
          setOpen((current) => !current);
          void loadNotifications();
        }}
        aria-label={
          unreadCount > 0
            ? `Inquiry notifications, ${unreadCount} unread`
            : "Inquiry notifications"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Inquiry notifications"
      >
        <IconBell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="backoffice-inquiry-notifications-badge" aria-hidden>
            {badgeLabel}
          </span>
        ) : null}
      </Button>

      {open ? (
        <div
          className="backoffice-inquiry-notifications-panel"
          role="dialog"
          aria-label="Unread inquiries"
        >
          <div className="backoffice-inquiry-notifications-panel-head">
            <p className="text-sm font-normal text-paper">Inquiries</p>
            <p className="text-xs text-muted">
              {unreadCount === 0
                ? "No unread messages"
                : `${unreadCount} unread${unreadCount === 1 ? "" : "s"}`}
            </p>
          </div>

          {recent.length === 0 ? (
            <p className="px-3.5 py-4 text-sm text-muted">You&apos;re all caught up.</p>
          ) : (
            <ul className="backoffice-inquiry-notifications-list">
              {recent.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="backoffice-inquiry-notifications-item"
                    onClick={() => {
                      setOpen(false);
                      router.push(INQUIRIES_HREF);
                    }}
                  >
                    <span className="block truncate font-medium text-paper">{item.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">{item.subject}</span>
                    <span className="mt-1 block text-[0.65rem] text-muted">{item.createdAtLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="backoffice-inquiry-notifications-panel-foot">
            <Link
              href={INQUIRIES_HREF}
              className="admin-action-link is-edit text-xs"
              onClick={() => setOpen(false)}
            >
              Open inquiry management
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
