"use client";

import { useEffect } from "react";

/**
 * Registers the portal service worker in production (and HTTPS / localhost).
 * Skips during Next.js hot reload to avoid stale SW fights in dev.
 */
export function PortalServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
        // Intentional: SW registration can fail offline / unsupported; app still works.
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
    }
  }, []);

  return null;
}
