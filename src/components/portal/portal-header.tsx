"use client";

import { PortalHeroBrand } from "@/components/brand/portal-hero-brand";
import { PortalHeaderUser } from "@/components/portal/portal-header-user";
import { usePortalNavigationState } from "@/components/portal/portal-navigation-loader";
import { PortalThemeToggle } from "@/components/portal/portal-theme-toggle";
import { PORTAL_NAV_LINKS } from "@/constants/portal-nav";
import type { PortalUser } from "@/lib/portal-auth";
import { rememberPortalAuthReturn } from "@/lib/portal-auth-return";
import { buildPathWithQuoteIntent } from "@/lib/portal-paths";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

const HERO_CONTENT_SELECTOR = ".portal-hero, .portal-page-hero";

/** Pages with a full-bleed hero; Contact has no hero so it keeps a sticky header. */
const HERO_HEADER_PATHS = new Set<string>(
  PORTAL_NAV_LINKS.map((link) => link.href).filter((href) => href !== "/contact"),
);

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const HERO_SCROLL_THRESHOLD = 64;

function usesHeroHeader(pathname: string) {
  return HERO_HEADER_PATHS.has(pathname);
}

function hasHeroContentInDocument() {
  return Boolean(document.querySelector(HERO_CONTENT_SELECTOR));
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg className="portal-nav-toggle-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      {open ? (
        <path
          d="M6 6l12 12M18 6 6 18"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M4 7h16M4 12h16M4 17h16"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function PortalHeader({ user }: { user: PortalUser | null }) {
  const pathname = usePathname();
  const navigation = usePortalNavigationState();
  const isNavigating = navigation?.isNavigating ?? false;
  const useHeroHeaderLayout = usesHeroHeader(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hasHeroContent, setHasHeroContent] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!useHeroHeaderLayout) {
      setScrolled(false);
      return;
    }

    const onScroll = () => {
      setScrolled(window.scrollY > HERO_SCROLL_THRESHOLD);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [useHeroHeaderLayout]);

  useEffect(() => {
    const updateHeroContent = () => {
      setHasHeroContent(hasHeroContentInDocument());
    };

    updateHeroContent();

    const observer = new MutationObserver(updateHeroContent);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isHeroOverlay =
    useHeroHeaderLayout && !scrolled && hasHeroContent && !isNavigating && !menuOpen;
  const showScrolledHeader =
    useHeroHeaderLayout && (scrolled || !hasHeroContent || isNavigating || menuOpen);
  const isProfileActive = pathname === "/profile" || pathname.startsWith("/profile/");
  const authReturnTarget = pathname.includes("/build")
    ? buildPathWithQuoteIntent(pathname)
    : pathname;
  const authReturnPath = encodeURIComponent(authReturnTarget);

  return (
    <header
      className={cn(
        "portal-header w-full transition-[background-color,border-color,box-shadow] duration-300",
        useHeroHeaderLayout ? "fixed inset-x-0 top-0" : "sticky top-0",
        isHeroOverlay && "portal-header--hero",
        showScrolledHeader && "portal-header--scrolled",
        menuOpen && "portal-header--menu-open",
      )}
    >
      <div className="portal-header-inner mx-auto flex max-w-6xl items-center justify-between gap-3 sm:gap-4">
        <PortalHeroBrand href="/" />

        <nav
          className="portal-header-desktop-nav hidden items-center gap-1 lg:flex xl:gap-2"
          aria-label="Main navigation"
        >
          {PORTAL_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                isHeroOverlay ? "portal-hero-nav-link" : "portal-site-nav-link",
                isNavActive(pathname, link.href) && "is-active",
              )}
              aria-current={isNavActive(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <PortalThemeToggle />
          {user ? (
            <PortalHeaderUser user={user} active={isProfileActive} />
          ) : (
            <>
              <Link
                href={`/login?from=${authReturnPath}`}
                className="portal-btn-ghost hidden sm:inline-flex"
                onClick={() => rememberPortalAuthReturn(authReturnTarget)}
              >
                Log in
              </Link>
              <Link
                href={`/register?from=${authReturnPath}`}
                className="portal-btn-primary hidden sm:inline-flex"
                onClick={() => rememberPortalAuthReturn(authReturnTarget)}
              >
                Register
              </Link>
            </>
          )}
          <button
            type="button"
            className="portal-nav-toggle portal-icon-btn lg:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      <div
        id={menuId}
        className={cn("portal-header-mobile-nav", menuOpen && "is-open")}
        hidden={!menuOpen}
      >
        <div
          className="portal-header-mobile-backdrop"
          aria-hidden
          onClick={() => setMenuOpen(false)}
        />
        <nav className="portal-header-mobile-panel" aria-label="Mobile navigation">
          <div className="portal-header-mobile-links">
            {PORTAL_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "portal-header-mobile-link",
                  isNavActive(pathname, link.href) && "is-active",
                )}
                aria-current={isNavActive(pathname, link.href) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
          {!user ? (
            <div className="portal-header-mobile-auth">
              <Link
                href={`/login?from=${authReturnPath}`}
                className="portal-btn-ghost"
                onClick={() => {
                  rememberPortalAuthReturn(authReturnTarget);
                  setMenuOpen(false);
                }}
              >
                Log in
              </Link>
              <Link
                href={`/register?from=${authReturnPath}`}
                className="portal-btn-primary"
                onClick={() => {
                  rememberPortalAuthReturn(authReturnTarget);
                  setMenuOpen(false);
                }}
              >
                Register
              </Link>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
