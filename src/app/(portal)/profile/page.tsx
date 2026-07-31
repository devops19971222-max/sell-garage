import { ProfileWorkspaceData } from "@/components/portal/profile-workspace-data";
import { PortalProfileWorkspace } from "@/components/portal/portal-profile-workspace";
import { requirePortalAuth } from "@/lib/portal-auth";
import { Suspense } from "react";

export default async function ProfilePage() {
  const user = await requirePortalAuth("/profile");
  const firstName = user.name.split(" ")[0];

  return (
    <div className="portal-profile-page">
      <div className="portal-profile-page-inner">
        <Suspense
          fallback={
            <PortalProfileWorkspace
              user={user}
              firstName={firstName}
              memberSince={null}
              quoteCount={0}
              acceptedQuoteCount={0}
              acceptedQuotes={[]}
              chatThreads={[]}
              isLoading
            />
          }
        >
          <ProfileWorkspaceData user={user} />
        </Suspense>
      </div>
    </div>
  );
}
