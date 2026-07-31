"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { safeRandomUUID } from "@/lib/uuid";

type PortalToastType = "success" | "error";

export type PortalToastAction = {
  href: string;
  label: string;
};

export type PortalToast = {
  id: string;
  type: PortalToastType;
  message: string;
  title?: string;
  action?: PortalToastAction;
  durationMs: number;
  exiting?: boolean;
};

type NotifyInput = {
  type: PortalToastType;
  message: string;
  title?: string;
  action?: PortalToastAction;
  durationMs?: number;
};

type PortalToastContextValue = {
  notify: (toast: NotifyInput) => void;
};

const PortalToastContext = createContext<PortalToastContextValue | null>(null);

const AUTO_DISMISS_MS = 4500;
const EXIT_ANIMATION_MS = 280;

function ToastIcon({ type }: { type: PortalToastType }) {
  if (type === "success") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="portal-toast-icon-svg" aria-hidden>
        <path
          d="M7.5 12.2 10.4 15.1 16.5 9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className="portal-toast-icon-svg" aria-hidden>
      <path
        d="M12 6v7.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.5" r="1.75" fill="currentColor" />
    </svg>
  );
}

function PortalToastItem({
  toast,
  onDismiss,
}: {
  toast: PortalToast;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.durationMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.durationMs, toast.id]);

  const hasBody = Boolean(toast.title);

  return (
    <div
      className={`portal-toast portal-toast-${toast.type}${hasBody ? " portal-toast--rich" : ""}${
        toast.exiting ? " is-exiting" : ""
      }`}
      role={toast.type === "error" ? "alert" : "status"}
    >
      <div className="portal-toast-glow" aria-hidden />
      <div className="portal-toast-icon-wrap">
        <ToastIcon type={toast.type} />
      </div>
      <div className="portal-toast-body">
        {toast.title ? <p className="portal-toast-title">{toast.title}</p> : null}
        <p className="portal-toast-message">{toast.message}</p>
        {toast.action ? (
          <Link href={toast.action.href} className="portal-toast-action">
            {toast.action.label}
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        className="portal-toast-dismiss"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
          <path
            d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div className="portal-toast-progress" aria-hidden>
        <span
          className="portal-toast-progress-bar"
          style={{ animationDuration: `${toast.durationMs}ms` }}
        />
      </div>
    </div>
  );
}

export function PortalToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<PortalToast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) =>
      current.map((toast) => (toast.id === id ? { ...toast, exiting: true } : toast)),
    );

    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, EXIT_ANIMATION_MS);
  }, []);

  const notify = useCallback(({ type, message, title, action, durationMs }: NotifyInput) => {
    const id = safeRandomUUID();
    setToasts((current) => [
      ...current,
      {
        id,
        type,
        message,
        title,
        action,
        durationMs: durationMs ?? (action || title ? 9000 : AUTO_DISMISS_MS),
      },
    ]);
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <PortalToastContext.Provider value={value}>
      {children}
      <div className="portal-toast-stack" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <PortalToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </PortalToastContext.Provider>
  );
}

export function usePortalToast() {
  const context = useContext(PortalToastContext);
  if (!context) {
    throw new Error("usePortalToast must be used within PortalToastProvider");
  }
  return context;
}
