"use client";

import type { SerializedChatMessage } from "@/domain/inquiry-chat";
import { isActivelyViewingPortalChatThread } from "@/lib/portal-chat-active-thread";
import { useEffect, useRef } from "react";

const POLL_URL = "/api/portal/chat/notifications";
const POLL_MS = 5_000;

function ensureDesktopNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "default") {
    void Notification.requestPermission();
  }
}

function showSupportDesktopNotification(message: SerializedChatMessage) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  if (isActivelyViewingPortalChatThread(message.inquiryId)) return;

  const title = message.senderName?.trim() || "NextSpan Support";
  const body =
    message.body.length > 140 ? `${message.body.slice(0, 137)}…` : message.body;
  const href = `/profile?tab=messages&thread=${encodeURIComponent(message.inquiryId)}`;

  // `renotify` is supported by Chromium but not yet in lib.dom NotificationOptions.
  const options: NotificationOptions & { renotify?: boolean } = {
    body,
    tag: `portal-chat-${message.inquiryId}`,
    renotify: true,
  };
  const notification = new Notification(title, options);

  notification.onclick = () => {
    window.focus();
    notification.close();
    window.location.assign(href);
  };
}

/** Site-wide desktop alerts for support replies while the user is on the portal. */
export function PortalChatDesktopNotifications() {
  const seenIdsRef = useRef<Set<string>>(new Set());
  const sinceRef = useRef(new Date().toISOString());

  useEffect(() => {
    ensureDesktopNotificationPermission();

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let inFlight: AbortController | null = null;

    async function poll() {
      if (cancelled) return;

      inFlight?.abort();
      const controller = new AbortController();
      inFlight = controller;

      try {
        const url = `${POLL_URL}?since=${encodeURIComponent(sinceRef.current)}`;
        const response = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;

        const body = (await response.json()) as { messages?: SerializedChatMessage[] };
        const messages = Array.isArray(body.messages) ? body.messages : [];

        for (const message of messages) {
          if (seenIdsRef.current.has(message.id)) continue;
          seenIdsRef.current.add(message.id);
          if (message.createdAt > sinceRef.current) {
            sinceRef.current = message.createdAt;
          }
          showSupportDesktopNotification(message);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Ignore transient network errors; next poll will retry.
      } finally {
        if (!cancelled) {
          timer = setTimeout(() => {
            void poll();
          }, POLL_MS);
        }
      }
    }

    void poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      inFlight?.abort();
    };
  }, []);

  return null;
}
