"use client";

import Link from "next/link";
import {
  portalLoginHref,
  rememberPortalAuthReturn,
} from "@/lib/portal-auth-return";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function PortalRegisterLoginCta() {
  const searchParams = useSearchParams();
  const fromQuery = searchParams.get("from");
  const [loginPath, setLoginPath] = useState("/login");

  useEffect(() => {
    rememberPortalAuthReturn(fromQuery);
    setLoginPath(portalLoginHref(fromQuery));
  }, [fromQuery]);

  return (
    <div className="portal-auth-login-callout">
      <span className="portal-auth-login-callout-label">
        <span className="portal-auth-login-callout-dot" aria-hidden />
        Already Registered?
      </span>
      <Link href={loginPath} className="portal-auth-login-callout-btn">
        Click Here to Log In
        <svg className="portal-auth-login-callout-arrow" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M3.5 8h9M8.5 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </div>
  );
}
