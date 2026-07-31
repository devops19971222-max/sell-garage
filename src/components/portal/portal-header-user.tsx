"use client";

import { IconLogOut } from "@/components/admin/admin-icons";
import { PortalAvatar } from "@/components/portal/portal-avatar";
import type { PortalUser } from "@/lib/portal-auth";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type PortalHeaderUserProps = {
  user: PortalUser;
  active?: boolean;
};

const MENU_WIDTH_PX = 296;
const MENU_GAP_PX = 10;
const VIEWPORT_PAD_PX = 12;

function ProfileMenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M6 20a6 6 0 0 1 12 0"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PortalHeaderUser({
  user,
  active = false,
}: PortalHeaderUserProps) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const close = useCallback(() => setOpen(false), []);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.min(MENU_WIDTH_PX, window.innerWidth - VIEWPORT_PAD_PX * 2);
    // Left edge of menu = left edge of avatar.
    let left = rect.left;
    const maxLeft = window.innerWidth - width - VIEWPORT_PAD_PX;
    if (left > maxLeft) {
      left = Math.max(VIEWPORT_PAD_PX, maxLeft);
    }

    setMenuStyle({
      position: "fixed",
      top: rect.bottom + MENU_GAP_PX,
      left,
      width,
      right: "auto",
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return;
    }
    updateMenuPosition();
  }, [open, updateMenuPosition]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        close();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [close, open, updateMenuPosition]);

  async function handleSignOut() {
    setSigningOut(true);
    const response = await fetch("/api/portal/logout", { method: "POST" });
    if (!response.ok) {
      setSigningOut(false);
      return;
    }
    window.location.assign("/");
  }

  return (
    <div className="portal-header-user" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={cn(
          "portal-header-avatar-btn",
          open && "is-open",
          active && "is-active",
        )}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={`Account menu for ${user.name}`}
        onClick={() => {
          if (!open) updateMenuPosition();
          setOpen((value) => !value);
        }}
      >
        <PortalAvatar
          name={user.name}
          avatarUrl={user.avatarUrl}
          className="portal-header-avatar"
        />
      </button>

      {open && menuStyle ? (
        <div
          id={menuId}
          role="menu"
          className="portal-header-user-menu"
          aria-label="Account"
          style={menuStyle}
        >
          <div className="portal-header-user-menu-hero">
            <PortalAvatar
              name={user.name}
              avatarUrl={user.avatarUrl}
              className="portal-header-user-menu-avatar"
            />
            <div className="portal-header-user-menu-meta">
              <p className="portal-header-user-menu-eyebrow">Signed in</p>
              <p className="portal-header-user-menu-name">{user.name}</p>
              <p className="portal-header-user-menu-email">{user.email}</p>
            </div>
          </div>

          <div className="portal-header-user-menu-actions">
            <Link
              role="menuitem"
              href="/profile"
              className={cn("portal-header-user-menu-item", active && "is-active")}
              aria-current={active ? "page" : undefined}
              onClick={close}
            >
              <span className="portal-header-user-menu-item-icon" aria-hidden>
                <ProfileMenuIcon className="portal-header-user-menu-icon" />
              </span>
              <span className="portal-header-user-menu-item-copy">
                <span className="portal-header-user-menu-item-label">Profile</span>
                <span className="portal-header-user-menu-item-hint">Account & quotes</span>
              </span>
            </Link>

            <button
              type="button"
              role="menuitem"
              className="portal-header-user-menu-item portal-header-user-menu-signout"
              disabled={signingOut}
              onClick={handleSignOut}
            >
              <span className="portal-header-user-menu-item-icon" aria-hidden>
                <IconLogOut className="portal-header-user-menu-icon" />
              </span>
              <span className="portal-header-user-menu-item-copy">
                <span className="portal-header-user-menu-item-label">
                  {signingOut ? "Signing out…" : "Sign out"}
                </span>
                <span className="portal-header-user-menu-item-hint">End this session</span>
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
