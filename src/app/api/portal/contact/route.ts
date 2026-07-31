import {
  getPortalContactFromAddress,
  getPortalContactInquiryEmail,
} from "@/lib/portal-contact-config";
import { contactInquirySchema } from "@/lib/portal-contact-inquiry-schema";
import { buildContactInquiryEmailContent, sendEmail } from "@/lib/email";
import { getPortalUser } from "@/lib/portal-auth";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import { createContactInquiry } from "@/server/portal/contact-inquiries.repository";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactInquirySchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { name, company, email, phone, subject, message } = parsed.data;
  const user = await getPortalUser();

  let inquiryId: string;

  try {
    const inquiry = await createContactInquiry({
      name,
      company,
      email,
      phone,
      subject,
      message,
      userId: user?.id ?? null,
    });
    inquiryId = inquiry.id;
  } catch (error) {
    await recordUnexpectedError({
      source: "portal/contact",
      error,
      route: "/api/portal/contact",
      meta: { stage: "save-inquiry" },
    });
    return Response.json({ error: "Unable to send inquiry. Please try again." }, { status: 500 });
  }

  const content = buildContactInquiryEmailContent({
    customerName: name,
    customerEmail: email,
    company,
    phone,
    subject,
    message,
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
      console.info("[portal/contact] Inquiry saved (email not delivered):", content.text);
      return Response.json({ ok: true, threadId: inquiryId });
    }

    await recordUnexpectedError({
      source: "portal/contact",
      error: emailResult.error,
      route: "/api/portal/contact",
      meta: { stage: "send-email" },
    });
    // Inquiry is already stored for backoffice management.
    return Response.json({ ok: true, threadId: inquiryId });
  }

  return Response.json({ ok: true, threadId: inquiryId });
}
