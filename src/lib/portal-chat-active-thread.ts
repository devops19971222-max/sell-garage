/** Tracks which inquiry thread the portal user is currently viewing in chat UI. */

let activeThreadId: string | null = null;

export function setActivePortalChatThread(threadId: string | null) {
  activeThreadId = threadId;
}

export function getActivePortalChatThread() {
  return activeThreadId;
}

export function isActivelyViewingPortalChatThread(threadId: string) {
  if (typeof document !== "undefined" && document.visibilityState !== "visible") {
    return false;
  }
  return activeThreadId === threadId;
}
