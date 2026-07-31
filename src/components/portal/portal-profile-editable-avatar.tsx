"use client";

import { PortalAvatar } from "@/components/portal/portal-avatar";
import { usePortalToast } from "@/components/portal/portal-toast";
import type { PortalUser } from "@/lib/portal-auth";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type PortalProfileEditableAvatarProps = {
  user: PortalUser;
};

const MENU_GAP_PX = 8;
const VIEWPORT_PAD_PX = 12;

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden>
      <path
        d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.3l1.1-1.6A1.5 1.5 0 0 1 10.15 3.5h3.7a1.5 1.5 0 0 1 1.25.9L16.2 6h1.3A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="12" cy="12.25" r="3.25" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function PortalProfileEditableAvatar({ user }: PortalProfileEditableAvatarProps) {
  const router = useRouter();
  const { notify } = usePortalToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);

  useEffect(() => {
    setAvatarUrl(user.avatarUrl);
  }, [user.avatarUrl]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const left = Math.min(
      Math.max(VIEWPORT_PAD_PX, rect.left),
      window.innerWidth - 168 - VIEWPORT_PAD_PX,
    );

    setMenuStyle({
      position: "fixed",
      top: rect.bottom + MENU_GAP_PX,
      left,
      zIndex: 60,
    });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuStyle(null);
      return;
    }
    updateMenuPosition();
  }, [menuOpen, updateMenuPosition]);

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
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
  }, [closeMenu, menuOpen, updateMenuPosition]);

  const busy = isUploading || isRemoving;

  function openFilePicker() {
    closeMenu();
    inputRef.current?.click();
  }

  function handleCameraClick() {
    if (busy) return;
    if (avatarUrl) {
      if (!menuOpen) updateMenuPosition();
      setMenuOpen((open) => !open);
      return;
    }
    openFilePicker();
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);

    const body = new FormData();
    body.append("avatar", file);

    const response = await fetch("/api/portal/avatar", {
      method: "POST",
      body,
    });
    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      notify({
        type: "error",
        message: responseBody.error ?? "Could not upload your photo. Please try again.",
      });
      setIsUploading(false);
      return;
    }

    setAvatarUrl(responseBody.user?.avatarUrl ?? null);
    setIsUploading(false);
    notify({ type: "success", message: "Profile photo updated." });
    router.refresh();
  }

  async function handleRemove() {
    closeMenu();
    setIsRemoving(true);

    const response = await fetch("/api/portal/avatar", { method: "DELETE" });
    const responseBody = await response.json().catch(() => ({}));

    if (!response.ok) {
      notify({
        type: "error",
        message: responseBody.error ?? "Could not remove your photo. Please try again.",
      });
      setIsRemoving(false);
      return;
    }

    setAvatarUrl(null);
    setIsRemoving(false);
    notify({ type: "success", message: "Profile photo removed." });
    router.refresh();
  }

  return (
    <div className="portal-profile-avatar-edit" ref={rootRef}>
      <PortalAvatar
        name={user.name}
        avatarUrl={avatarUrl}
        className="portal-profile-avatar"
      />
      <button
        ref={triggerRef}
        type="button"
        className="portal-profile-avatar-camera"
        disabled={busy}
        aria-expanded={avatarUrl ? menuOpen : undefined}
        aria-haspopup={avatarUrl ? "menu" : undefined}
        aria-controls={avatarUrl && menuOpen ? menuId : undefined}
        aria-label={
          busy
            ? isRemoving
              ? "Removing profile photo"
              : "Uploading profile photo"
            : avatarUrl
              ? "Profile photo options"
              : "Upload profile photo"
        }
        onClick={handleCameraClick}
      >
        <CameraIcon />
      </button>

      {menuOpen && avatarUrl && menuStyle ? (
        <div
          id={menuId}
          role="menu"
          className="portal-profile-avatar-menu"
          aria-label="Profile photo"
          style={menuStyle}
        >
          <button
            type="button"
            role="menuitem"
            className="portal-profile-avatar-menu-item"
            disabled={busy}
            onClick={openFilePicker}
          >
            Change photo
          </button>
          <button
            type="button"
            role="menuitem"
            className="portal-profile-avatar-menu-item is-danger"
            disabled={busy}
            onClick={handleRemove}
          >
            {isRemoving ? "Removing…" : "Remove photo"}
          </button>
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={handleFileChange}
      />
    </div>
  );
}
