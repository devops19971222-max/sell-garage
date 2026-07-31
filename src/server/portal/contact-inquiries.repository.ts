import { db } from "@/lib/db";
import { createContactInquiryWithThread } from "@/server/portal/inquiry-chat.repository";

export type CreateContactInquiryInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  userId?: string | null;
};

export async function createContactInquiry(input: CreateContactInquiryInput) {
  const { inquiry } = await createContactInquiryWithThread(input);
  return inquiry;
}

export async function listContactInquiries() {
  return db.contactInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function listContactInquiryMessagesForAdmin() {
  return db.contactInquiryMessage.findMany({
    where: { senderRole: "USER" },
    orderBy: { createdAt: "desc" },
    include: { inquiry: true },
  });
}

export async function countUnreadContactInquiries() {
  return db.contactInquiry.count({
    where: { readAt: null },
  });
}

export async function listRecentUnreadContactInquiries(limit = 5) {
  return db.contactInquiry.findMany({
    where: { readAt: null },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: {
      id: true,
      name: true,
      subject: true,
      createdAt: true,
      lastMessageAt: true,
    },
  });
}

export async function markContactInquiryRead(id: string) {
  return db.contactInquiry.update({
    where: { id },
    data: { readAt: new Date(), adminLastReadAt: new Date() },
  });
}

export async function markContactInquiryUnread(id: string) {
  return db.contactInquiry.update({
    where: { id },
    data: { readAt: null },
  });
}
