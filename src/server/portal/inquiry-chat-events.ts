import type { SerializedChatMessage } from "@/domain/inquiry-chat";

type ThreadListener = (message: SerializedChatMessage) => void;

const PORTAL_OFFLINE_GRACE_MS = 5_000;

const globalForChat = globalThis as typeof globalThis & {
  __contactInquiryChatListeners?: Map<string, Set<ThreadListener>>;
  __contactInquiryPortalViewers?: Map<string, number>;
  __contactInquiryPortalOfflineTimers?: Map<string, ReturnType<typeof setTimeout>>;
};

function getListeners() {
  if (!globalForChat.__contactInquiryChatListeners) {
    globalForChat.__contactInquiryChatListeners = new Map();
  }
  return globalForChat.__contactInquiryChatListeners;
}

function getPortalViewers() {
  if (!globalForChat.__contactInquiryPortalViewers) {
    globalForChat.__contactInquiryPortalViewers = new Map();
  }
  return globalForChat.__contactInquiryPortalViewers;
}

function getPortalOfflineTimers() {
  if (!globalForChat.__contactInquiryPortalOfflineTimers) {
    globalForChat.__contactInquiryPortalOfflineTimers = new Map();
  }
  return globalForChat.__contactInquiryPortalOfflineTimers;
}

export function subscribeToInquiryChat(
  inquiryId: string,
  listener: ThreadListener,
): () => void {
  const listeners = getListeners();
  let set = listeners.get(inquiryId);
  if (!set) {
    set = new Set();
    listeners.set(inquiryId, set);
  }
  set.add(listener);

  return () => {
    set?.delete(listener);
    if (set && set.size === 0) {
      listeners.delete(inquiryId);
    }
  };
}

export function publishInquiryChatMessage(message: SerializedChatMessage) {
  const set = getListeners().get(message.inquiryId);
  if (!set) return;
  for (const listener of set) {
    listener(message);
  }
}

/** Mark a portal customer as viewing this thread (SSE connected). */
export function trackPortalViewer(inquiryId: string): () => void {
  const viewers = getPortalViewers();
  const timers = getPortalOfflineTimers();

  const pending = timers.get(inquiryId);
  if (pending) {
    clearTimeout(pending);
    timers.delete(inquiryId);
  }

  viewers.set(inquiryId, (viewers.get(inquiryId) ?? 0) + 1);

  return () => {
    const current = viewers.get(inquiryId) ?? 0;
    if (current <= 1) {
      viewers.delete(inquiryId);
      // Grace period so brief tab switches don't immediately trigger email.
      const existing = timers.get(inquiryId);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => {
        timers.delete(inquiryId);
      }, PORTAL_OFFLINE_GRACE_MS);
      timers.set(inquiryId, timer);
      return;
    }
    viewers.set(inquiryId, current - 1);
  };
}

/**
 * True while a portal SSE stream is open for the thread, or during the short
 * offline grace period after the last portal viewer disconnects.
 */
export function isPortalViewerOnline(inquiryId: string): boolean {
  const viewers = getPortalViewers();
  if ((viewers.get(inquiryId) ?? 0) > 0) return true;
  return getPortalOfflineTimers().has(inquiryId);
}
