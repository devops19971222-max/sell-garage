"use client";

import type {
  ChatMessageSenderRole,
  SerializedChatMessage,
} from "@/domain/inquiry-chat";
import { getActivePortalChatThread, setActivePortalChatThread } from "@/lib/portal-chat-active-thread";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

type InquiryLiveChatProps = {
  inquiryId: string;
  viewerRole: ChatMessageSenderRole;
  messagesUrl: string;
  streamUrl: string;
  className?: string;
  emptyHint?: string;
  onMessageSent?: (message: SerializedChatMessage) => void;
};

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function formatDayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (sameDay(date, today)) return "Today";
  if (sameDay(date, yesterday)) return "Yesterday";

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

function dayKey(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function InquiryLiveChat({
  inquiryId,
  viewerRole,
  messagesUrl,
  streamUrl,
  className,
  emptyHint = "No messages yet. Send a note and a NextSpan specialist will reply here.",
  onMessageSent,
}: InquiryLiveChatProps) {
  const [messages, setMessages] = useState<SerializedChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const knownIdsRef = useRef<Set<string>>(new Set());

  function appendMessage(message: SerializedChatMessage) {
    if (knownIdsRef.current.has(message.id)) return;
    knownIdsRef.current.add(message.id);
    setMessages((current) => [...current, message]);
  }

  useEffect(() => {
    if (viewerRole !== "USER") return;
    setActivePortalChatThread(inquiryId);
    return () => {
      if (getActivePortalChatThread() === inquiryId) {
        setActivePortalChatThread(null);
      }
    };
  }, [inquiryId, viewerRole]);

  useEffect(() => {
    let cancelled = false;
    knownIdsRef.current = new Set();
    setMessages([]);
    setLoading(true);
    setError(null);

    async function load() {
      try {
        const response = await fetch(messagesUrl, { cache: "no-store" });
        const body = (await response.json().catch(() => ({}))) as {
          messages?: SerializedChatMessage[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(body.error ?? "Unable to load messages.");
        }
        if (cancelled) return;
        const next = body.messages ?? [];
        knownIdsRef.current = new Set(next.map((item) => item.id));
        setMessages(next);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load messages.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [inquiryId, messagesUrl]);

  useEffect(() => {
    const source = new EventSource(streamUrl);

    source.addEventListener("ready", () => setLive(true));
    source.addEventListener("message", (event) => {
      try {
        const payload = JSON.parse(event.data) as SerializedChatMessage;
        appendMessage(payload);
      } catch {
        // Ignore malformed events.
      }
    });
    source.onerror = () => setLive(false);

    return () => {
      source.close();
      setLive(false);
    };
  }, [streamUrl]);

  useEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function sendDraft() {
    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    setError(null);
    try {
      const response = await fetch(messagesUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: SerializedChatMessage;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to send message.");
      }
      if (payload.message) {
        appendMessage(payload.message);
        onMessageSent?.(payload.message);
      }
      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send message.");
    } finally {
      setSending(false);
    }
  }

  function handleSend(event: React.FormEvent) {
    event.preventDefault();
    void sendDraft();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendDraft();
    }
  }

  return (
    <div className={cn("inquiry-live-chat", className)}>
      <div className="inquiry-live-chat-toolbar">
        <p className="inquiry-live-chat-subtitle">
          {viewerRole === "ADMIN" ? "Customer thread" : "Direct with NextSpan"}
        </p>
        <span className={cn("inquiry-live-chat-status", live && "is-live")}>
          <span className="inquiry-live-chat-status-dot" aria-hidden />
          {live ? "Online" : "Reconnecting…"}
        </span>
      </div>

      <div
        ref={messagesRef}
        className="inquiry-live-chat-messages"
        role="log"
        aria-live="polite"
      >
        {loading ? (
          <div className="inquiry-live-chat-empty-figure">
            <p>Loading messages…</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="inquiry-live-chat-empty-figure">
            <p className="inquiry-live-chat-empty-title">Whenever you&apos;re ready</p>
            <p>{emptyHint}</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const mine = message.senderRole === viewerRole;
            const label =
              message.senderName || (message.senderRole === "ADMIN" ? "NextSpan" : "You");
            const previous = messages[index - 1];
            const showDay = !previous || dayKey(previous.createdAt) !== dayKey(message.createdAt);

            return (
              <div key={message.id} className="inquiry-live-chat-entry">
                {showDay ? (
                  <div className="inquiry-live-chat-day">
                    <span>{formatDayLabel(message.createdAt)}</span>
                  </div>
                ) : null}
                <div className={cn("inquiry-live-chat-row", mine ? "is-mine" : "is-theirs")}>
                  <div className={cn("inquiry-live-chat-bubble", mine ? "is-mine" : "is-theirs")}>
                    <div className="inquiry-live-chat-bubble-meta">
                      <span>{label}</span>
                      <span>{formatTime(message.createdAt)}</span>
                    </div>
                    <p className="inquiry-live-chat-bubble-body">{message.body}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error ? (
        <p className="inquiry-live-chat-error" role="alert">
          {error}
        </p>
      ) : null}

      <form className="inquiry-live-chat-composer" onSubmit={handleSend}>
        <textarea
          id={`chat-draft-${inquiryId}`}
          className="inquiry-live-chat-input"
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            viewerRole === "ADMIN"
              ? "Reply to the customer…"
              : "Write a message about your project…"
          }
          aria-label="Message"
          disabled={sending}
        />
        <div className="inquiry-live-chat-composer-bar">
          <span className="inquiry-live-chat-composer-hint">Enter to send · Shift+Enter for a new line</span>
          <button
            type="submit"
            className="inquiry-live-chat-send"
            disabled={sending || !draft.trim()}
          >
            {sending ? "Sending…" : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
