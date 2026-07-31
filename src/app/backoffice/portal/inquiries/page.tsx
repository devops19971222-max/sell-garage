import { PortalInquiriesSummary } from "@/components/portal/portal-inquiries-summary";
import { PortalInquiriesTable } from "@/components/portal/portal-inquiries-table";
import { formatDateTime } from "@/components/portal/portal-inquiries-table-helpers";
import { listContactInquiryMessagesForAdmin } from "@/server/portal/contact-inquiries.repository";

export default async function PortalInquiriesPage() {
  let messages: Awaited<ReturnType<typeof listContactInquiryMessagesForAdmin>> = [];

  try {
    messages = await listContactInquiryMessagesForAdmin();
  } catch {
    messages = [];
  }

  const rows = messages.map((message) => {
    const inquiry = message.inquiry;
    return {
      id: message.id,
      inquiryId: inquiry.id,
      body: message.body,
      senderRole: message.senderRole,
      senderName: message.senderName,
      createdAt: message.createdAt.toISOString(),
      createdAtLabel: formatDateTime(message.createdAt),
      name: inquiry.name,
      company: inquiry.company,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      read: inquiry.readAt !== null,
      responded: inquiry.respondedAt !== null,
      responseSubject: inquiry.responseSubject,
      responseMessage: inquiry.responseMessage,
      respondedAt: inquiry.respondedAt?.toISOString() ?? null,
      respondedAtLabel: inquiry.respondedAt ? formatDateTime(inquiry.respondedAt) : null,
      inquiryCreatedAt: inquiry.createdAt.toISOString(),
      inquiryCreatedAtLabel: formatDateTime(inquiry.createdAt),
      inquirySummaryMessage: inquiry.message,
      adminLastReadAt: inquiry.adminLastReadAt?.toISOString() ?? null,
    };
  });

  const summaryRows = rows.map((row) => ({
    inquiryId: row.inquiryId,
    read: row.read,
    responded: row.responded,
    createdAt: row.inquiryCreatedAt,
  }));

  return (
    <div className="admin-page-stack login-attempts-page">
      <PortalInquiriesSummary rows={summaryRows} />
      <PortalInquiriesTable messageItems={rows} />
    </div>
  );
}
