export type PortalInquiryRow = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  responded: boolean;
  responseSubject: string | null;
  responseMessage: string | null;
  respondedAt: string | null;
  respondedAtLabel: string | null;
  createdAt: string;
  createdAtLabel: string;
};

/** One admin table row per contact/chat message, grouped by inquiry subject in the portal. */
export type PortalInquiryMessageListRow = {
  id: string;
  inquiryId: string;
  body: string;
  senderRole: "USER" | "ADMIN";
  senderName: string | null;
  createdAt: string;
  createdAtLabel: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  read: boolean;
  responded: boolean;
  responseSubject: string | null;
  responseMessage: string | null;
  respondedAt: string | null;
  respondedAtLabel: string | null;
  inquiryCreatedAt: string;
  inquiryCreatedAtLabel: string;
  inquirySummaryMessage: string;
  adminLastReadAt: string | null;
};

export function portalInquiryRowFromMessageListRow(
  row: PortalInquiryMessageListRow,
): PortalInquiryRow {
  return {
    id: row.inquiryId,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.inquirySummaryMessage,
    read: row.read,
    responded: row.responded,
    responseSubject: row.responseSubject,
    responseMessage: row.responseMessage,
    respondedAt: row.respondedAt,
    respondedAtLabel: row.respondedAtLabel,
    createdAt: row.inquiryCreatedAt,
    createdAtLabel: row.inquiryCreatedAtLabel,
  };
}

export type PortalInquiryStatus = "new" | "read" | "responded";

export type PortalInquiryMessageItemStatus = PortalInquiryStatus | "support";

export function getPortalInquiryMessageItemStatus(
  row: Pick<
    PortalInquiryMessageListRow,
    "senderRole" | "createdAt" | "read" | "responded" | "respondedAt" | "adminLastReadAt"
  >,
): PortalInquiryMessageItemStatus {
  if (row.senderRole === "ADMIN") return "support";

  const messageAt = new Date(row.createdAt).getTime();

  if (row.responded) {
    const respondedAt = row.respondedAt ? new Date(row.respondedAt).getTime() : null;
    if (respondedAt === null || messageAt <= respondedAt) {
      return "responded";
    }
  }

  const adminReadAt = row.adminLastReadAt
    ? new Date(row.adminLastReadAt).getTime()
    : null;

  if (adminReadAt === null) {
    return row.read ? "read" : "new";
  }
  return messageAt > adminReadAt ? "new" : "read";
}

export function getPortalInquiryStatus(row: Pick<PortalInquiryRow, "read" | "responded">): PortalInquiryStatus {
  if (row.responded) return "responded";
  if (row.read) return "read";
  return "new";
}

export function portalInquiryStatusLabel(status: PortalInquiryStatus | PortalInquiryMessageItemStatus) {
  if (status === "support") return "Support";
  if (status === "new") return "New";
  if (status === "responded") return "Responded";
  return "Read";
}

export function portalInquiryStatusBadgeClass(status: PortalInquiryStatus | PortalInquiryMessageItemStatus) {
  if (status === "new") return "admin-status-badge is-accent";
  if (status === "support") return "admin-status-badge is-success";
  if (status === "responded") return "admin-status-badge is-success";
  return "admin-status-badge";
}
