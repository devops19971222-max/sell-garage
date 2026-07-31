"use client";

import { InquiryLiveChat } from "@/components/portal/inquiry-live-chat";
import type { SerializedChatThread } from "@/domain/inquiry-chat";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type PortalProfileMessagesProps = {
  threads: SerializedChatThread[];
  initialThreadId?: string | null;
  onUnreadCountChange?: (count: number) => void;
};

type MobileView = "list" | "thread";

function formatThreadTime(iso: string | null) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function PortalProfileMessages({
  threads: initialThreads,
  initialThreadId = null,
  onUnreadCountChange,
}: PortalProfileMessagesProps) {
  const [threads, setThreads] = useState(initialThreads);
  const selectedId = useMemo(() => {
    if (initialThreadId && threads.some((thread) => thread.id === initialThreadId)) {
      return initialThreadId;
    }
    return threads[0]?.id ?? null;
  }, [initialThreadId, threads]);

  const [activeThreadId, setActiveThreadId] = useState<string | null>(selectedId);
  const [mobileView, setMobileView] = useState<MobileView>(
    initialThreadId ? "thread" : "list",
  );

  useEffect(() => {
    setThreads(initialThreads);
  }, [initialThreads]);

  useEffect(() => {
    setActiveThreadId(selectedId);
    if (initialThreadId && selectedId === initialThreadId) {
      setMobileView("thread");
    }
  }, [selectedId, initialThreadId]);
  useEffect(() => {
    if (!activeThreadId) return;
    setThreads((current) => {
      const target = current.find((thread) => thread.id === activeThreadId);
      if (!target?.unread) return current;
      return current.map((thread) =>
        thread.id === activeThreadId ? { ...thread, unread: false } : thread,
      );
    });
  }, [activeThreadId]);

  useEffect(() => {
    onUnreadCountChange?.(threads.filter((thread) => thread.unread).length);
  }, [threads, onUnreadCountChange]);

  const activeThread = threads.find((thread) => thread.id === activeThreadId) ?? null;

  function selectThread(threadId: string) {
    setActiveThreadId(threadId);
    setMobileView("thread");
    setThreads((current) =>
      current.map((thread) =>
        thread.id === threadId ? { ...thread, unread: false } : thread,
      ),
    );

    const url = new URL(window.location.href);
    url.searchParams.set("tab", "messages");
    url.searchParams.set("thread", threadId);
    window.history.replaceState(window.history.state, "", url.toString());
  }

  function showList() {
    setMobileView("list");
  }

  function showThread() {
    setMobileView("thread");
  }

  if (threads.length === 0) {
    return (
      <div className="portal-profile-messages-empty">
        <div className="portal-profile-messages-empty-card">
          <h3 className="portal-profile-messages-empty-title">No open projects yet</h3>
          <p className="portal-profile-content-lead">
            Reach out from Contact and we&apos;ll open a desk thread about your carport, quote, or
            install.
          </p>
          <Link href="/contact" className="portal-btn-primary inline-flex px-5 py-2.5">
            Contact NextSpan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-profile-messages">
      <header className="portal-profile-messages-intro">
        <h2 className="portal-profile-messages-intro-title">Project desk</h2>
        <p className="portal-profile-messages-lead">
          A quiet place to talk with NextSpan about your structure, quote, or install. Replies
          show up here as they come in.
        </p>
      </header>

      <div
        className={cn(
          "portal-profile-messages-layout",
          mobileView === "list" && "is-list-view",
          mobileView === "thread" && "is-thread-view",
        )}
      >
        <aside className="portal-profile-messages-list" aria-label="Inquiry subjects">
          <div className="portal-profile-messages-list-head">
            <p className="portal-profile-messages-list-label">Inquiry Subject</p>
            <span className="portal-profile-messages-list-count">{threads.length}</span>
          </div>
          <ul className="portal-profile-messages-thread-list">
            {threads.map((thread) => (
              <li key={thread.id}>
                <button
                  type="button"
                  className={cn(
                    "portal-profile-messages-thread",
                    activeThreadId === thread.id && "is-active",
                    thread.unread && "is-unread",
                  )}
                  aria-current={activeThreadId === thread.id ? "true" : undefined}
                  aria-label={
                    thread.unread
                      ? `${thread.subject}, unread messages`
                      : thread.subject
                  }
                  onClick={() => selectThread(thread.id)}
                >
                  <span className="portal-profile-messages-thread-body">
                    <span className="portal-profile-messages-thread-top">
                      <span className="portal-profile-messages-thread-subject">
                        {thread.unread ? (
                          <span className="portal-profile-messages-thread-dot" aria-hidden />
                        ) : null}
                        {thread.subject}
                      </span>
                      <span className="portal-profile-messages-thread-time">
                        {formatThreadTime(thread.lastMessageAt)}
                      </span>
                    </span>
                    <span className="portal-profile-messages-thread-preview">{thread.preview}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {mobileView === "list" && activeThreadId ? (
          <button
            type="button"
            className="portal-profile-messages-list-dismiss"
            aria-label="Close inquiry subjects"
            onClick={showThread}
          />
        ) : null}

        <div className="portal-profile-messages-panel">
          {activeThread ? (
            <>
              <div className="portal-profile-messages-panel-header">
                <button
                  type="button"
                  className="portal-profile-messages-back"
                  onClick={showList}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Inquiry Subject
                </button>
                <div className="portal-profile-messages-panel-header-copy">
                  <h2>{activeThread.subject}</h2>
                  <p className="portal-profile-messages-panel-meta">NextSpan</p>
                </div>
              </div>
              <InquiryLiveChat
                inquiryId={activeThread.id}
                viewerRole="USER"
                messagesUrl={`/api/portal/chat/threads/${activeThread.id}/messages`}
                streamUrl={`/api/portal/chat/threads/${activeThread.id}/stream`}
              />
            </>
          ) : (
            <div className="portal-profile-messages-panel-idle">
              <p className="inquiry-live-chat-empty">Select a project to continue.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
