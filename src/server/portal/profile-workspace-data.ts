import type { PortalUser } from "@/lib/portal-auth";
import { formatPortalQuoteDate } from "@/lib/portal-quote-display";
import { serializePortalProjectListItems } from "@/lib/serialize-portal-project";
import { listChatThreadsForPortalUser } from "@/server/portal/inquiry-chat.repository";
import { getPortalUserCreatedAt } from "@/server/portal/profile.repository";
import { listPortalQuotesForUser } from "@/server/portal/quotes";

export async function loadProfileWorkspaceData(user: PortalUser) {
  const [account, acceptedQuotes, allQuotes, chatThreads] = await Promise.all([
    getPortalUserCreatedAt(user.id),
    listPortalQuotesForUser(user, { status: "ACCEPTED" }),
    listPortalQuotesForUser(user),
    listChatThreadsForPortalUser(user),
  ]);

  return {
    firstName: user.name.split(" ")[0],
    memberSince: account ? formatPortalQuoteDate(account.createdAt) : null,
    quoteCount: allQuotes.length,
    acceptedQuoteCount: acceptedQuotes.length,
    acceptedQuotes: serializePortalProjectListItems(acceptedQuotes),
    chatThreads,
  };
}
