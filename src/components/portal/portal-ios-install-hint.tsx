"use client";

import { useEffect, useState } from "react";

const DISMISS_KEY = "nextspan-ios-install-dismissed";

function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iosUa = /iPad|iPhone|iPod/.test(ua);
  const iPadOsDesktopUa = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iosUa || iPadOsDesktopUa;
}

function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

/**
 * Safari does not show a native install prompt. Brief Add-to-Home-Screen tip for iPad/iPhone.
 */
export function PortalIosInstallHint() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
      if (!isIosDevice() || isStandaloneDisplay()) return;
      setVisible(true);
    } catch {
      // sessionStorage can throw in private mode
    }
  }, []);

  if (!visible) return null;

  function dismiss() {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  }

  return (
    <div className="portal-ios-install" role="status">
      <p className="portal-ios-install-copy">
        For a fuller iPad experience, open Share and choose <strong>Add to Home Screen</strong>.
      </p>
      <button type="button" className="portal-ios-install-dismiss" onClick={dismiss}>
        Got it
      </button>
    </div>
  );
}
