export type ChatMessageSenderRole = "USER" | "ADMIN";

export type SerializedChatMessage = {
  id: string;
  inquiryId: string;
  body: string;
  senderRole: ChatMessageSenderRole;
  senderName: string | null;
  createdAt: string;
};

export type SerializedChatThread = {
  id: string;
  subject: string;
  preview: string;
  lastMessageAt: string | null;
  createdAt: string;
  unread: boolean;
};
