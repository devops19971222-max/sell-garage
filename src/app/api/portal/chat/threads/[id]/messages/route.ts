import { getPortalUser } from "@/lib/portal-auth";
import {
  createInquiryChatMessage,
  getInquiryForPortalUser,
  linkInquiryUserIfMissing,
  listInquiryMessages,
  markInquiryReadForViewer,
} from "@/server/portal/inquiry-chat.repository";
import { chatMessageBodySchema } from "@/lib/inquiry-chat-schema";
import { buildChatInquiryEmailContent, sendEmail } from "@/lib/email";
import {
  getPortalContactFromAddress,
  getPortalContactInquiryEmail,
} from "@/lib/portal-contact-config";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { id } = await context.params;
  const inquiry = await getInquiryForPortalUser(id, user);
  if (!inquiry) {
    return Response.json({ error: "Thread not found" }, { status: 404 });
  }

  await linkInquiryUserIfMissing(id, user.id);
  await markInquiryReadForViewer(id, "USER");
  const messages = await listInquiryMessages(id);
  return Response.json({ messages });
}

export async function POST(request: Request, context: RouteContext) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { id } = await context.params;
  const inquiry = await getInquiryForPortalUser(id, user);
  if (!inquiry) {
    return Response.json({ error: "Thread not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = chatMessageBodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid message" },
      { status: 400 },
    );
  }

  try {
    await linkInquiryUserIfMissing(id, user.id);
    const message = await createInquiryChatMessage({
      inquiryId: id,
      body: parsed.data.body,
      senderRole: "USER",
      senderName: user.name,
    });

    const content = buildChatInquiryEmailContent({
      customerName: inquiry.name,
      customerEmail: inquiry.email,
      company: inquiry.company,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: parsed.data.body,
    });

    const emailResult = await sendEmail({
      to: getPortalContactInquiryEmail(),
      from: getPortalContactFromAddress(),
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (!emailResult.ok) {
      if ("skipped" in emailResult && emailResult.skipped) {
        console.info(
          "[portal/chat] Message saved (email not delivered):",
          content.text,
        );
      } else {
        await recordUnexpectedError({
          source: "portal/chat",
          error: emailResult.error,
          route: `/api/portal/chat/threads/${id}/messages`,
          meta: { stage: "send-email" },
        });
      }
      // Chat message is already saved; do not fail the send over email.
    }

    return Response.json({ message }, { status: 201 });
  } catch (error) {
    await recordUnexpectedError({
      source: "portal/chat",
      error,
      route: `/api/portal/chat/threads/${id}/messages`,
    });
    return Response.json({ error: "Unable to send message." }, { status: 500 });
  }
}
