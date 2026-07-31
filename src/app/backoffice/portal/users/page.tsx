import { PortalUsersSummary } from "@/components/portal/portal-users-summary";
import { PortalUsersTable } from "@/components/portal/portal-users-table";
import { isPortalUserEmailVerified } from "@/lib/portal-email-verification";
import { listPortalUsers } from "@/server/portal/admin.repository";

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

export default async function PortalUsersPage() {
  let users: Awaited<ReturnType<typeof listPortalUsers>> = [];

  try {
    users = await listPortalUsers();
  } catch {
    users = [];
  }

  const rows = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    quoteCount: user.quoteCount,
    acceptedQuoteCount: user.acceptedQuoteCount,
    createdAt: user.createdAt.toISOString(),
    createdAtLabel: formatDate(user.createdAt),
    blocked: user.blocked,
    verified: isPortalUserEmailVerified(user.emailVerifiedAt, user.createdAt),
  }));

  return (
    <div className="admin-page-stack login-attempts-page">
      <PortalUsersSummary users={rows} />
      <PortalUsersTable users={rows} />
    </div>
  );
}
