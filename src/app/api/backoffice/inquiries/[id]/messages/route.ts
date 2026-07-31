import {
  createInquiryChatMessage,
  getInquiryById,
  listInquiryMessages,
  markInquiryReadForViewer,
} from "@/server/portal/inquiry-chat.repository";
import { isPortalViewerOnline } from "@/server/portal/inquiry-chat-events";
import { chatMessageBodySchema } from "@/lib/inquiry-chat-schema";
import { buildInquiryReplyEmailContent, sendEmail } from "@/lib/email";
import { getPortalContactFromAddress } from "@/lib/portal-contact-config";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const inquiry = await getInquiryById(id);
  if (!inquiry) {
    return Response.json({ error: "Inquiry not found" }, { status: 404 });
  }

  await markInquiryReadForViewer(id, "ADMIN");
  const messages = await listInquiryMessages(id);
  return Response.json({ messages });
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const inquiry = await getInquiryById(id);
  if (!inquiry) {
    return Response.json({ error: "Inquiry not found" }, { status: 404 });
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
    const message = await createInquiryChatMessage({
      inquiryId: id,
      body: parsed.data.body,
      senderRole: "ADMIN",
      senderName: "NextSpan Support",
    });

    const customerOnline = isPortalViewerOnline(id);
    let emailed = false;

    if (!customerOnline) {
      const content = buildInquiryReplyEmailContent({
        customerName: inquiry.name,
        replySubject: inquiry.responseSubject || `Re: ${inquiry.subject}`,
        replyMessage: parsed.data.body,
        originalSubject: inquiry.subject,
        originalMessage: inquiry.message,
      });

      const emailResult = await sendEmail({
        to: inquiry.email,
        from: getPortalContactFromAddress(),
        subject: content.subject,
        html: content.html,
        text: content.text,
      });

      if (!emailResult.ok && !("skipped" in emailResult && emailResult.skipped)) {
        await recordUnexpectedError({
          source: "backoffice/inquiries/chat",
          error: emailResult.error,
          route: `/api/backoffice/inquiries/${id}/messages`,
          meta: { stage: "offline-email" },
        });
        // Chat message is already saved; do not fail the reply over email.
      } else if (emailResult.ok) {
        emailed = true;
      }
    }

    return Response.json({ message, emailed, customerOnline }, { status: 201 });
  } catch (error) {
    await recordUnexpectedError({
      source: "backoffice/inquiries/chat",
      error,
      route: `/api/backoffice/inquiries/${id}/messages`,
    });
    return Response.json({ error: "Unable to send message." }, { status: 500 });
  }
}
