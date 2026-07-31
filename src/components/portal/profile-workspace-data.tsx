import { PortalProfileWorkspace } from "@/components/portal/portal-profile-workspace";
import type { PortalUser } from "@/lib/portal-auth";
import { loadProfileWorkspaceData } from "@/server/portal/profile-workspace-data";

export async function ProfileWorkspaceData({ user }: { user: PortalUser }) {
  const data = await loadProfileWorkspaceData(user);

  return (
    <PortalProfileWorkspace
      user={user}
      firstName={data.firstName}
      memberSince={data.memberSince}
      quoteCount={data.quoteCount}
      acceptedQuoteCount={data.acceptedQuoteCount}
      acceptedQuotes={data.acceptedQuotes}
      chatThreads={data.chatThreads}
    />
  );
}
