import {
  countUnreadContactInquiries,
  listRecentUnreadContactInquiries,
} from "@/server/portal/contact-inquiries.repository";

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

export async function GET() {
  try {
    const [unreadCount, recent] = await Promise.all([
      countUnreadContactInquiries(),
      listRecentUnreadContactInquiries(5),
    ]);

    return Response.json({
      unreadCount,
      recent: recent.map((item) => {
        const activityAt = item.lastMessageAt ?? item.createdAt;
        return {
          id: item.id,
          name: item.name,
          subject: item.subject,
          createdAt: activityAt.toISOString(),
          createdAtLabel: formatDateTime(activityAt),
        };
      }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load inquiry notifications";
    return Response.json({ error: message }, { status: 500 });
  }
}
