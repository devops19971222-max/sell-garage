"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type AdminRowMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  disabled?: boolean;
  children: ReactNode;
  /** Estimated panel height for flip-above logic. */
  estimatedHeight?: number;
};

function IconMore() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="5" cy="10" r="1.25" fill="currentColor" />
      <circle cx="10" cy="10" r="1.25" fill="currentColor" />
      <circle cx="15" cy="10" r="1.25" fill="currentColor" />
    </svg>
  );
}

function computeMenuStyle(
  button: HTMLButtonElement,
  estimatedHeight: number,
): CSSProperties {
  const rect = button.getBoundingClientRect();
  const menuWidth = 8.5 * 16;
  const viewportPadding = 8;
  const gap = 4;

  let left = rect.right - menuWidth;
  let top = rect.bottom + gap;

  if (left < viewportPadding) {
    left = viewportPadding;
  }
  if (left + menuWidth > window.innerWidth - viewportPadding) {
    left = Math.max(viewportPadding, window.innerWidth - menuWidth - viewportPadding);
  }

  if (top + estimatedHeight > window.innerHeight - viewportPadding) {
    top = Math.max(viewportPadding, rect.top - estimatedHeight - gap);
  }

  return {
    position: "fixed",
    top,
    left,
    width: menuWidth,
    zIndex: 100,
  };
}

export function AdminRowMenu({
  open,
  onOpenChange,
  label,
  disabled = false,
  children,
  estimatedHeight = 120,
}: AdminRowMenuProps) {
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const updateMenuPosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    setMenuStyle(computeMenuStyle(button, estimatedHeight));
  }, [estimatedHeight]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return;
    }

    updateMenuPosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onOpenChangeRef.current(false);
    }

    function handleReposition() {
      updateMenuPosition();
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateMenuPosition]);

  const menu =
    open && menuStyle && mounted
      ? createPortal(
          <div
            ref={menuRef}
            className="login-history-row-menu-panel login-history-row-menu-panel--portal"
            style={menuStyle}
            role="menu"
          >
            {children}
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="login-history-row-menu">
      <button
        ref={buttonRef}
        type="button"
        className="login-history-more-btn"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        disabled={disabled}
        onClick={() => onOpenChangeRef.current(!open)}
      >
        <IconMore />
      </button>
      {menu}
    </div>
  );
}
