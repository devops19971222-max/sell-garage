"use client";

import { PortalProfileForm } from "@/components/portal/portal-profile-form";
import { PortalProfileAcceptedQuotes } from "@/components/portal/portal-profile-accepted-quotes";
import { PortalProfileEditableAvatar } from "@/components/portal/portal-profile-editable-avatar";
import { PortalProfileMessages } from "@/components/portal/portal-profile-messages";
import { PortalProfileTabLoading } from "@/components/portal/portal-profile-tab-loading";
import type { PortalUser } from "@/lib/portal-auth";
import type { SerializedPortalProjectListItem } from "@/lib/serialize-portal-project";
import type { SerializedChatThread } from "@/domain/inquiry-chat";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useTransition } from "react";

type ProfileTab = "info" | "quotes" | "messages";

type PortalProfileWorkspaceProps = {
  user: PortalUser;
  firstName: string;
  memberSince: string | null;
  quoteCount: number;
  acceptedQuoteCount: number;
  acceptedQuotes: SerializedPortalProjectListItem[];
  chatThreads?: SerializedChatThread[];
  isLoading?: boolean;
};

function getTabFromParams(searchParams: Pick<URLSearchParams, "get">): ProfileTab {
  const tab = searchParams.get("tab");
  if (tab === "quotes") return "quotes";
  if (tab === "messages") return "messages";
  return "info";
}

function ProfileNavTab({
  id,
  active,
  label,
  count,
  pending,
  onClick,
}: {
  id: string;
  active: boolean;
  label: string;
  count?: number;
  pending?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      id={id}
      role="tab"
      aria-selected={active}
      aria-controls={id.replace("-btn", "")}
      aria-busy={pending}
      className={cn("portal-profile-nav-tab", active && "is-active", pending && "is-pending")}
      onClick={onClick}
    >
      <span>{label}</span>
      {count !== undefined ? <span className="portal-profile-nav-tab-count">{count}</span> : null}
    </button>
  );
}

function ProfileTabPanelContent({
  activeTab,
  user,
  acceptedQuotes,
  chatThreads,
  initialThreadId,
  isLoading,
  onUnreadCountChange,
}: {
  activeTab: ProfileTab;
  user: PortalUser;
  acceptedQuotes: SerializedPortalProjectListItem[];
  chatThreads: SerializedChatThread[];
  initialThreadId: string | null;
  isLoading?: boolean;
  onUnreadCountChange?: (count: number) => void;
}) {
  if (isLoading) {
    return <PortalProfileTabLoading tab={activeTab} />;
  }

  if (activeTab === "info") {
    return (
      <>
        <p className="portal-profile-content-lead">
          Edit your details below, then save everything with one click.
        </p>
        <PortalProfileForm user={user} variant="card" />
      </>
    );
  }

  if (activeTab === "messages") {
    return (
      <PortalProfileMessages
        threads={chatThreads}
        initialThreadId={initialThreadId}
        onUnreadCountChange={onUnreadCountChange}
      />
    );
  }

  return (
    <>
      <div className="portal-profile-content-toolbar">
        <p className="portal-profile-content-lead">
          Accepted quotes ready for production, delivery, and installation planning.
        </p>
        <Link href="/quotes" className="portal-btn-ghost px-4 py-2">
          View all quotes
        </Link>
      </div>
      <PortalProfileAcceptedQuotes quotes={acceptedQuotes} embedded />
    </>
  );
}

function tabPanelId(tab: ProfileTab) {
  if (tab === "info") return "profile-tab-info";
  if (tab === "quotes") return "profile-tab-quotes";
  return "profile-tab-messages";
}

function tabButtonId(tab: ProfileTab) {
  return `${tabPanelId(tab)}-btn`;
}

function buildTabUrl(tab: ProfileTab, threadId?: string | null) {
  const url = new URL(window.location.href);
  if (tab === "info") {
    url.searchParams.delete("tab");
    url.searchParams.delete("thread");
  } else {
    url.searchParams.set("tab", tab);
    if (tab === "messages" && threadId) {
      url.searchParams.set("thread", threadId);
    } else {
      url.searchParams.delete("thread");
    }
  }
  return `${url.pathname}${url.search}`;
}

function countUnreadAdminThreads(threads: SerializedChatThread[]) {
  return threads.filter((thread) => thread.unread).length;
}

function PortalProfileWorkspaceInner({
  user,
  firstName,
  memberSince,
  quoteCount,
  acceptedQuoteCount,
  acceptedQuotes,
  chatThreads = [],
  isLoading = false,
}: PortalProfileWorkspaceProps) {
  const searchParams = useSearchParams();
  const initialTab = getTabFromParams(searchParams);
  const initialThreadId = searchParams.get("thread");
  const [selectedTab, setSelectedTab] = useState<ProfileTab>(initialTab);
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [isTabPending, startTabTransition] = useTransition();
  const [unreadAdminCount, setUnreadAdminCount] = useState(() =>
    countUnreadAdminThreads(chatThreads),
  );
  const showMetricsLoading = isLoading;
  const panelTab = isTabPending ? selectedTab : activeTab;
  const showPanelLoading = isLoading || isTabPending;

  useEffect(() => {
    const tabFromUrl = getTabFromParams(searchParams);
    setSelectedTab(tabFromUrl);
    setActiveTab(tabFromUrl);
  }, [searchParams]);

  useEffect(() => {
    setUnreadAdminCount(countUnreadAdminThreads(chatThreads));
  }, [chatThreads]);

  function setTab(tab: ProfileTab) {
    if (tab === selectedTab) return;

    setSelectedTab(tab);

    startTabTransition(() => {
      setActiveTab(tab);
      window.history.replaceState(
        window.history.state,
        "",
        buildTabUrl(tab, tab === "messages" ? initialThreadId : null),
      );
    });
  }

  return (
    <div className="portal-profile-workspace">
      <div className="portal-profile-hero-band">
        <div className="portal-profile-hero-band-glow" aria-hidden />
        <div className="portal-profile-hero-band-inner">
          <div className="portal-profile-hero-identity">
            <PortalProfileEditableAvatar user={user} />
            <div className="min-w-0">
              <p className="portal-profile-hero-eyebrow">Welcome back, {firstName}</p>
              <h1 className="portal-profile-hero-name">{user.name}</h1>
              <p className="portal-profile-hero-meta">
                <span>{user.email}</span>
                {memberSince ? (
                  <>
                    <span className="portal-profile-hero-meta-dot" aria-hidden>
                      ·
                    </span>
                    <span>Member since {memberSince}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="portal-profile-hero-actions">
            <Link href="/quotes" className="portal-btn-dark px-5 py-2.5">
              My quotes
            </Link>
            <Link href="/carports" className="portal-btn-primary px-5 py-2.5">
              Browse carports
            </Link>
          </div>
        </div>
      </div>

      <div
        className={cn("portal-profile-metrics", showMetricsLoading && "is-loading")}
        role="list"
        aria-busy={showMetricsLoading}
      >
        <div className="portal-profile-metric" role="listitem">
          {showMetricsLoading ? (
            <span className="portal-skeleton-bar portal-profile-metric-skeleton" />
          ) : (
            <span className="portal-profile-metric-value">{quoteCount}</span>
          )}
          <span className="portal-profile-metric-label">Total quotes</span>
        </div>
        <div className="portal-profile-metric" role="listitem">
          {showMetricsLoading ? (
            <span className="portal-skeleton-bar portal-profile-metric-skeleton" />
          ) : (
            <span className="portal-profile-metric-value">{acceptedQuoteCount}</span>
          )}
          <span className="portal-profile-metric-label">Accepted</span>
        </div>
        <div className="portal-profile-metric" role="listitem">
          {showMetricsLoading ? (
            <span className="portal-skeleton-bar portal-profile-metric-skeleton" />
          ) : (
            <span className="portal-profile-metric-value">
              {Math.max(quoteCount - acceptedQuoteCount, 0)}
            </span>
          )}
          <span className="portal-profile-metric-label">In progress</span>
        </div>
      </div>

      <nav className="portal-profile-nav" role="tablist" aria-label="Profile sections">
        <ProfileNavTab
          id="profile-tab-info-btn"
          active={selectedTab === "info"}
          label="My info"
          pending={isTabPending && selectedTab === "info"}
          onClick={() => setTab("info")}
        />
        <ProfileNavTab
          id="profile-tab-quotes-btn"
          active={selectedTab === "quotes"}
          label="Accepted quotes"
          count={isLoading ? undefined : acceptedQuotes.length}
          pending={isTabPending && selectedTab === "quotes"}
          onClick={() => setTab("quotes")}
        />
        <ProfileNavTab
          id="profile-tab-messages-btn"
          active={selectedTab === "messages"}
          label="Messages"
          count={isLoading || unreadAdminCount === 0 ? undefined : unreadAdminCount}
          pending={isTabPending && selectedTab === "messages"}
          onClick={() => setTab("messages")}
        />
      </nav>

      <div
        role="tabpanel"
        id={tabPanelId(panelTab)}
        aria-labelledby={tabButtonId(panelTab)}
        aria-busy={showPanelLoading}
        className="portal-profile-content"
      >
        <ProfileTabPanelContent
          activeTab={panelTab}
          user={user}
          acceptedQuotes={acceptedQuotes}
          chatThreads={chatThreads}
          initialThreadId={initialThreadId}
          isLoading={showPanelLoading}
          onUnreadCountChange={setUnreadAdminCount}
        />
      </div>
    </div>
  );
}

export function PortalProfileWorkspace(props: PortalProfileWorkspaceProps) {
  return (
    <Suspense
      fallback={
        <div className="portal-profile-workspace portal-profile-workspace--loading">
          <PortalProfileTabLoading />
        </div>
      }
    >
      <PortalProfileWorkspaceInner {...props} />
    </Suspense>
  );
}
