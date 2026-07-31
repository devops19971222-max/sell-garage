import { db } from "@/lib/db";
import type { PortalUser } from "@/lib/portal-auth";
import type {
  ChatMessageSenderRole,
  SerializedChatMessage,
  SerializedChatThread,
} from "@/domain/inquiry-chat";
import { publishInquiryChatMessage } from "@/server/portal/inquiry-chat-events";
import type { ContactInquiry, ContactInquiryMessage, ContactInquiryMessageSender } from "@prisma/client";

function toSenderRole(role: ContactInquiryMessageSender): ChatMessageSenderRole {
  return role === "ADMIN" ? "ADMIN" : "USER";
}

export function serializeChatMessage(message: ContactInquiryMessage): SerializedChatMessage {
  return {
    id: message.id,
    inquiryId: message.inquiryId,
    body: message.body,
    senderRole: toSenderRole(message.senderRole),
    senderName: message.senderName,
    createdAt: message.createdAt.toISOString(),
  };
}

function isUnreadForViewer(
  inquiry: Pick<ContactInquiry, "lastMessageAt" | "userLastReadAt" | "adminLastReadAt">,
  lastSenderRole: ContactInquiryMessageSender | null,
  viewerRole: ChatMessageSenderRole,
) {
  if (!inquiry.lastMessageAt || !lastSenderRole) return false;
  if (lastSenderRole === viewerRole) return false;

  const lastReadAt =
    viewerRole === "USER" ? inquiry.userLastReadAt : inquiry.adminLastReadAt;
  if (!lastReadAt) return true;
  return inquiry.lastMessageAt > lastReadAt;
}

function inquiryIdentityWhere(input: { userId?: string | null; email: string }) {
  const emailMatch = { email: { equals: input.email, mode: "insensitive" as const } };
  if (input.userId) {
    return { OR: [{ userId: input.userId }, emailMatch] };
  }
  return emailMatch;
}

/**
 * One chat thread per contact identity + subject.
 * Reuses an existing inquiry when found; merges any duplicate threads first.
 */
export async function createContactInquiryWithThread(input: {
  userId?: string | null;
  name: string;
  company: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const now = new Date();

  const result = await db.$transaction(async (tx) => {
    const existing = await tx.contactInquiry.findMany({
      where: {
        subject: input.subject,
        ...inquiryIdentityWhere(input),
      },
      orderBy: [{ createdAt: "asc" }],
      select: { id: true },
    });

    if (existing.length === 0) {
      const inquiry = await tx.contactInquiry.create({
        data: {
          userId: input.userId ?? null,
          name: input.name,
          company: input.company,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          message: input.message,
          lastMessageAt: now,
          userLastReadAt: now,
        },
      });

      const firstMessage = await tx.contactInquiryMessage.create({
        data: {
          inquiryId: inquiry.id,
          body: input.message,
          senderRole: "USER",
          senderName: input.name,
          createdAt: now,
        },
      });

      return { inquiry, firstMessage, reused: false as const };
    }

    const [keeper, ...duplicates] = existing;
    const duplicateIds = duplicates.map((row) => row.id);

    if (duplicateIds.length > 0) {
      await tx.contactInquiryMessage.updateMany({
        where: { inquiryId: { in: duplicateIds } },
        data: { inquiryId: keeper.id },
      });
      await tx.contactInquiry.deleteMany({
        where: { id: { in: duplicateIds } },
      });
    }

    const inquiry = await tx.contactInquiry.update({
      where: { id: keeper.id },
      data: {
        userId: input.userId ?? undefined,
        name: input.name,
        company: input.company,
        email: input.email,
        phone: input.phone,
        message: input.message,
        lastMessageAt: now,
        userLastReadAt: now,
        // New user message → mark unread for backoffice
        readAt: null,
      },
    });

    const firstMessage = await tx.contactInquiryMessage.create({
      data: {
        inquiryId: inquiry.id,
        body: input.message,
        senderRole: "USER",
        senderName: input.name,
        createdAt: now,
      },
    });

    return { inquiry, firstMessage, reused: true as const };
  });

  if (result.reused) {
    publishInquiryChatMessage(serializeChatMessage(result.firstMessage));
  }

  return { inquiry: result.inquiry, firstMessage: result.firstMessage };
}

/**
 * Collapse multiple inquiries with the same subject into one thread for this user.
 * Keeps the oldest inquiry; moves messages from newer duplicates into it.
 */
async function mergeDuplicateThreadsForPortalUser(user: PortalUser) {
  const inquiries = await db.contactInquiry.findMany({
    where: {
      OR: [{ userId: user.id }, { email: { equals: user.email, mode: "insensitive" } }],
    },
    orderBy: [{ createdAt: "asc" }],
    select: { id: true, subject: true, lastMessageAt: true },
  });

  const bySubject = new Map<string, typeof inquiries>();
  for (const inquiry of inquiries) {
    const key = inquiry.subject.toLowerCase();
    const group = bySubject.get(key) ?? [];
    group.push(inquiry);
    bySubject.set(key, group);
  }

  const groups = [...bySubject.values()].filter((group) => group.length > 1);
  if (groups.length === 0) return;

  await db.$transaction(async (tx) => {
    for (const group of groups) {
      const [keeper, ...duplicates] = group;
      const duplicateIds = duplicates.map((row) => row.id);
      const latestMessageAt = group.reduce<Date | null>((latest, row) => {
        if (!row.lastMessageAt) return latest;
        if (!latest || row.lastMessageAt > latest) return row.lastMessageAt;
        return latest;
      }, null);

      await tx.contactInquiryMessage.updateMany({
        where: { inquiryId: { in: duplicateIds } },
        data: { inquiryId: keeper.id },
      });
      await tx.contactInquiry.deleteMany({
        where: { id: { in: duplicateIds } },
      });
      if (latestMessageAt && (!keeper.lastMessageAt || latestMessageAt > keeper.lastMessageAt)) {
        await tx.contactInquiry.update({
          where: { id: keeper.id },
          data: { lastMessageAt: latestMessageAt },
        });
      }
    }
  });
}

export async function listChatThreadsForPortalUser(
  user: PortalUser,
): Promise<SerializedChatThread[]> {
  await mergeDuplicateThreadsForPortalUser(user);

  const inquiries = await db.contactInquiry.findMany({
    where: {
      OR: [{ userId: user.id }, { email: { equals: user.email, mode: "insensitive" } }],
    },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return inquiries.map((inquiry) => {
    const last = inquiry.messages[0] ?? null;
    return {
      id: inquiry.id,
      subject: inquiry.subject,
      preview: last?.body ?? inquiry.message,
      lastMessageAt: (inquiry.lastMessageAt ?? inquiry.createdAt).toISOString(),
      createdAt: inquiry.createdAt.toISOString(),
      unread: isUnreadForViewer(inquiry, last?.senderRole ?? null, "USER"),
    };
  });
}

export async function countUnreadChatThreadsForPortalUser(user: PortalUser) {
  const threads = await listChatThreadsForPortalUser(user);
  return threads.filter((thread) => thread.unread).length;
}

/** Admin replies newer than `since` across all of a portal user's threads (for polling). */
export async function listAdminChatMessagesForPortalUserSince(
  user: PortalUser,
  since: Date,
  take = 50,
): Promise<SerializedChatMessage[]> {
  const messages = await db.contactInquiryMessage.findMany({
    where: {
      senderRole: "ADMIN",
      createdAt: { gt: since },
      inquiry: {
        OR: [{ userId: user.id }, { email: { equals: user.email, mode: "insensitive" } }],
      },
    },
    orderBy: { createdAt: "asc" },
    take,
  });
  return messages.map(serializeChatMessage);
}

export async function getInquiryForPortalUser(inquiryId: string, user: PortalUser) {
  return db.contactInquiry.findFirst({
    where: {
      id: inquiryId,
      OR: [{ userId: user.id }, { email: { equals: user.email, mode: "insensitive" } }],
    },
  });
}

export async function getInquiryById(inquiryId: string) {
  return db.contactInquiry.findUnique({ where: { id: inquiryId } });
}

export async function listInquiryMessages(inquiryId: string) {
  const messages = await db.contactInquiryMessage.findMany({
    where: { inquiryId },
    orderBy: { createdAt: "asc" },
  });
  return messages.map(serializeChatMessage);
}

export async function markInquiryReadForViewer(
  inquiryId: string,
  viewerRole: ChatMessageSenderRole,
) {
  const now = new Date();
  return db.contactInquiry.update({
    where: { id: inquiryId },
    data:
      viewerRole === "USER"
        ? { userLastReadAt: now }
        : { adminLastReadAt: now, readAt: now },
  });
}

export async function createInquiryChatMessage(input: {
  inquiryId: string;
  body: string;
  senderRole: ChatMessageSenderRole;
  senderName: string | null;
}) {
  const now = new Date();

  const message = await db.$transaction(async (tx) => {
    const created = await tx.contactInquiryMessage.create({
      data: {
        inquiryId: input.inquiryId,
        body: input.body,
        senderRole: input.senderRole,
        senderName: input.senderName,
        createdAt: now,
      },
    });

    await tx.contactInquiry.update({
      where: { id: input.inquiryId },
      data:
        input.senderRole === "USER"
          ? {
              lastMessageAt: now,
              userLastReadAt: now,
              // New user message → mark unread for backoffice bell
              readAt: null,
            }
          : {
              lastMessageAt: now,
              adminLastReadAt: now,
              readAt: now,
              respondedAt: now,
              responseMessage: input.body,
            },
    });

    return created;
  });

  const serialized = serializeChatMessage(message);
  publishInquiryChatMessage(serialized);
  return serialized;
}

export async function linkInquiryUserIfMissing(inquiryId: string, userId: string) {
  return db.contactInquiry.updateMany({
    where: { id: inquiryId, userId: null },
    data: { userId },
  });
}
