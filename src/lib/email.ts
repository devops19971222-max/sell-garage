type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  /** Overrides EMAIL_FROM when set (e.g. contact inquiries). */
  from?: string;
};

type SendEmailResult =
  | { ok: true; id?: string }
  | { ok: false; skipped?: boolean; error: string };

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    input.from?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    "NextSpan <onboarding@resend.dev>";

  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY is not set; email was not sent.", {
      to: input.to,
      subject: input.subject,
    });
    return { ok: false, skipped: true, error: "Email provider is not configured" };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  const body = (await response.json().catch(() => ({}))) as { id?: string; message?: string };

  if (!response.ok) {
    const error = body.message ?? `Email provider returned ${response.status}`;
    console.error("[email] Failed to send email:", error);
    return { ok: false, error };
  }

  return { ok: true, id: body.id };
}

export function buildVerificationEmailContent(options: {
  name: string;
  verifyUrl: string;
}) {
  const subject = "Confirm your email — NextSpan";
  const text = [
    `Hi ${options.name},`,
    "",
    "Thanks for joining NextSpan. Confirm this email so we know it's you, then you're set to start quoting.",
    "",
    "Confirm email:",
    options.verifyUrl,
    "",
    "If you didn't create an account, you can ignore this message.",
    "",
    "— NextSpan Structures",
  ].join("\n");

  const html = buildPortalAuthEmailHtml({
    preheader: "Confirm your email to finish setting up your NextSpan account.",
    headline: "Confirm your email",
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#161616;">
        Hi ${escapeHtml(options.name)},
      </p>
      <p style="margin:0 0 28px;font-size:16px;line-height:1.55;color:#525252;">
        Thanks for joining NextSpan. Confirm this address so we know it&rsquo;s you&mdash;then you&rsquo;re set to start quoting.
      </p>
    `,
    ctaLabel: "Confirm email",
    ctaUrl: options.verifyUrl,
    footnote: "If you didn&rsquo;t create an account, you can ignore this message.",
  });

  return { subject, html, text };
}

export function buildPasswordResetEmailContent(options: {
  name: string;
  resetUrl: string;
}) {
  const subject = "Reset your NextSpan password";
  const text = [
    `Hi ${options.name},`,
    "",
    "We got a request to reset the password on your NextSpan account.",
    "Open this link to choose a new one (expires in one hour):",
    options.resetUrl,
    "",
    "If you didn't ask for this, you can ignore this message — your password stays the same.",
    "",
    "— NextSpan Structures",
  ].join("\n");

  const html = buildPortalAuthEmailHtml({
    preheader: "Choose a new password for your NextSpan account. Link expires in one hour.",
    headline: "Reset your password",
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#161616;">
        Hi ${escapeHtml(options.name)},
      </p>
      <p style="margin:0 0 28px;font-size:16px;line-height:1.55;color:#525252;">
        We got a request to reset the password on your NextSpan account. Use the button below to choose a new one&mdash;this link expires in one hour.
      </p>
    `,
    ctaLabel: "Choose new password",
    ctaUrl: options.resetUrl,
    footnote:
      "If you didn&rsquo;t ask for this, you can ignore this message&mdash;your password stays the same.",
  });

  return { subject, html, text };
}

export type ContactInquiryEmailInput = {
  customerName: string;
  customerEmail: string;
  company?: string | null;
  phone?: string | null;
  subject: string;
  message: string;
  /** Overrides the default staff subject prefix. */
  kind?: "contact" | "chat";
};

export function buildContactInquiryEmailContent(options: ContactInquiryEmailInput) {
  const kind = options.kind ?? "contact";
  const emailSubject =
    kind === "chat"
      ? `NextSpan chat message: ${options.subject}`
      : `NextSpan contact inquiry: ${options.subject}`;

  const company = options.company?.trim() || "";
  const phone = options.phone?.trim() || "";
  const preview = options.message.trim().slice(0, 120);

  const textLines = [
    kind === "chat" ? "New chat message" : "New contact inquiry",
    "",
    `Subject: ${options.subject}`,
    `Name: ${options.customerName}`,
    ...(company ? [`Company: ${company}`] : []),
    `Email: ${options.customerEmail}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    "",
    "Message:",
    options.message,
  ];

  const inboxUrl = getInquiriesInboxUrl();
  if (inboxUrl) {
    textLines.push("", `View in backoffice: ${inboxUrl}`);
  }
  textLines.push("", `Reply to: ${options.customerEmail}`);

  const detailRows = [
    { label: "Name", value: options.customerName },
    ...(company ? [{ label: "Company", value: company }] : []),
    {
      label: "Email",
      value: options.customerEmail,
      href: `mailto:${options.customerEmail}`,
    },
    ...(phone
      ? [
          {
            label: "Phone",
            value: phone,
            href: `tel:${phone.replace(/[^\d+]/g, "")}`,
          },
        ]
      : []),
  ];

  const replyMailto = buildReplyMailto({
    to: options.customerEmail,
    subject: `Re: ${options.subject}`,
    body: `Hi ${options.customerName},\n\n`,
  });

  const html = buildPortalBrandEmailHtml({
    preheader:
      preview.length > 0
        ? `${options.customerName} — ${preview}`
        : `${options.customerName} sent a ${kind === "chat" ? "chat message" : "contact inquiry"}`,
    eyebrow: kind === "chat" ? "Chat message" : "Contact inquiry",
    headline: options.subject,
    bodyHtml: `
      <p style="margin:0 0 22px;font-size:15px;line-height:1.55;color:${EMAIL_COLORS.body};">
        ${
          kind === "chat"
            ? "A customer sent a new message in an existing inquiry thread."
            : "Someone submitted a message through the NextSpan contact form."
        }
      </p>
      ${buildEmailDetailTable(detailRows)}
      ${buildEmailMessagePanel({
        text: options.message,
        label: "Message",
        tone: "accent",
      })}
      ${buildEmailCtaRow([
        { label: "Reply to customer", url: replyMailto, variant: "primary" },
        ...(inboxUrl
          ? [{ label: "View in backoffice", url: inboxUrl, variant: "secondary" as const }]
          : []),
      ])}
    `,
    footnote: "This notification was sent by NextSpan Structures.",
  });

  return { subject: emailSubject, html, text: textLines.join("\n") };
}

export function buildChatInquiryEmailContent(options: {
  customerName: string;
  customerEmail: string;
  company: string;
  phone: string;
  subject: string;
  message: string;
}) {
  return buildContactInquiryEmailContent({
    ...options,
    kind: "chat",
  });
}

export function buildInquiryReplyEmailContent(options: {
  customerName: string;
  replySubject: string;
  replyMessage: string;
  originalSubject: string;
  originalMessage: string;
}) {
  const subject = options.replySubject;
  const text = [
    `Hi ${options.customerName},`,
    "",
    options.replyMessage,
    "",
    "—",
    "NextSpan Structures",
    "Engineering & Sales",
    "",
    `Regarding your inquiry: ${options.originalSubject}`,
    options.originalMessage,
    "",
    "Questions? Just reply to this email, our team is here to help.",
  ].join("\n");

  const html = buildPortalBrandEmailHtml({
    preheader: options.replyMessage.trim().slice(0, 120),
    eyebrow: "Reply from our team",
    headline: options.replySubject,
    bodyHtml: `
      <p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:${EMAIL_COLORS.ink};">
        Hi ${escapeHtml(options.customerName)},
      </p>
      ${buildEmailMessagePanel({
        text: options.replyMessage,
        tone: "primary",
      })}
      ${buildEmailSignatureBlock()}
      ${buildOriginalInquiryPanel({
        subject: options.originalSubject,
        message: options.originalMessage,
      })}
    `,
    footnote:
      "Questions? Just reply to this email&mdash;our team is here to help.",
  });

  return { subject, html, text };
}

const EMAIL_COLORS = {
  bg: "#f0ece4",
  card: "#ffffff",
  border: "#e0dcd4",
  ink: "#161616",
  muted: "#8a8478",
  body: "#525252",
  accent: "#e06b2e",
  accentDark: "#c85a24",
  soft: "#f7f4ef",
} as const;

const EMAIL_FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Shared shell for portal auth emails — matches NextSpan portal brand (warm paper, steel, accent). */
function buildPortalAuthEmailHtml(options: {
  preheader: string;
  headline: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footnote: string;
}) {
  const safeUrl = escapeHtml(options.ctaUrl);

  return buildPortalBrandEmailHtml({
    preheader: options.preheader,
    headline: options.headline,
    bodyHtml: `
      ${options.bodyHtml}
      ${buildEmailCtaRow([{ label: options.ctaLabel, url: options.ctaUrl, variant: "primary" }])}
      <p style="margin:0 0 8px;font-size:12px;line-height:1.45;color:${EMAIL_COLORS.muted};">
        Or paste this link into your browser:
      </p>
      <p style="margin:0 0 28px;font-size:12px;line-height:1.5;word-break:break-all;">
        <a href="${safeUrl}" style="color:${EMAIL_COLORS.accentDark};text-decoration:underline;">${safeUrl}</a>
      </p>
    `,
    footnote: options.footnote,
  });
}

/** Branded HTML shell shared by auth, contact, and reply emails. */
function buildPortalBrandEmailHtml(options: {
  preheader: string;
  eyebrow?: string;
  headline: string;
  bodyHtml: string;
  footnote: string;
}) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(options.headline)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_COLORS.bg};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(options.preheader)}
  </div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:${EMAIL_COLORS.bg};">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;width:100%;">
          <tr>
            <td align="left" style="padding:0 4px 20px;font-family:${EMAIL_FONT};">
              <span style="font-size:15px;font-weight:700;letter-spacing:0.02em;color:${EMAIL_COLORS.ink};">NextSpan</span>
              <span style="font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${EMAIL_COLORS.muted};padding-left:8px;">Structures</span>
            </td>
          </tr>
          <tr>
            <td style="background-color:${EMAIL_COLORS.card};border:1px solid ${EMAIL_COLORS.border};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="height:3px;line-height:3px;font-size:0;background-color:${EMAIL_COLORS.accent};">&nbsp;</td>
                </tr>
                <tr>
                  <td style="padding:36px 36px 32px;font-family:${EMAIL_FONT};">
                    ${
                      options.eyebrow
                        ? `<p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${EMAIL_COLORS.accent};">${escapeHtml(options.eyebrow)}</p>`
                        : ""
                    }
                    <h1 style="margin:0 0 20px;font-size:24px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${EMAIL_COLORS.ink};">
                      ${escapeHtml(options.headline)}
                    </h1>
                    ${options.bodyHtml}
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                      <tr>
                        <td style="border-top:1px solid ${EMAIL_COLORS.border};padding-top:20px;">
                          <p style="margin:0;font-size:13px;line-height:1.5;color:${EMAIL_COLORS.muted};">
                            ${options.footnote}
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="left" style="padding:24px 4px 0;font-family:${EMAIL_FONT};font-size:12px;line-height:1.5;color:${EMAIL_COLORS.muted};">
              NextSpan Structures
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

function buildEmailDetailTable(
  rows: Array<{ label: string; value: string; href?: string }>,
) {
  const cells = rows
    .map((row, index) => {
      const valueHtml = row.href
        ? `<a href="${escapeHtml(row.href)}" style="color:${EMAIL_COLORS.accentDark};text-decoration:none;font-weight:600;">${escapeHtml(row.value)}</a>`
        : `<span style="color:${EMAIL_COLORS.ink};font-weight:600;">${escapeHtml(row.value)}</span>`;
      const border =
        index < rows.length - 1
          ? `border-bottom:1px solid ${EMAIL_COLORS.border};`
          : "";

      return `
        <tr>
          <td style="padding:12px 0;${border}width:34%;vertical-align:top;font-size:13px;line-height:1.45;color:${EMAIL_COLORS.muted};font-family:${EMAIL_FONT};">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding:12px 0;${border}vertical-align:top;font-size:14px;line-height:1.45;font-family:${EMAIL_FONT};">
            ${valueHtml}
          </td>
        </tr>
      `;
    })
    .join("");

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 8px;">
      ${cells}
    </table>
  `;
}

/** Preformatted text flush against the tag so white-space:pre-wrap does not inherit template indentation. */
function buildEmailMessagePanel(options: {
  text: string;
  label?: string;
  tone: "primary" | "accent" | "muted";
}) {
  const labelHtml = options.label
    ? `<p style="margin:24px 0 10px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${EMAIL_COLORS.muted};font-family:${EMAIL_FONT};">${escapeHtml(options.label)}</p>`
    : "";

  const borderLeft =
    options.tone === "muted"
      ? `border-left:3px solid ${EMAIL_COLORS.border};`
      : `border-left:3px solid ${EMAIL_COLORS.accent};`;

  const color =
    options.tone === "muted" ? EMAIL_COLORS.body : EMAIL_COLORS.ink;
  const fontSize = options.tone === "muted" ? "14px" : "16px";
  const safeText = escapeHtml(options.text);

  return `${labelHtml}<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 28px;"><tr><td align="left" style="padding:16px 18px;background-color:${EMAIL_COLORS.soft};${borderLeft}font-family:${EMAIL_FONT};font-size:${fontSize};line-height:1.65;color:${color};white-space:pre-wrap;word-break:break-word;">${safeText}</td></tr></table>`;
}

function buildEmailSignatureBlock() {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 28px;">
      <tr>
        <td style="padding-top:4px;border-top:1px solid ${EMAIL_COLORS.border};">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
            <tr>
              <td style="width:3px;background-color:${EMAIL_COLORS.accent};font-size:0;line-height:0;">&nbsp;</td>
              <td style="padding-left:14px;font-family:${EMAIL_FONT};">
                <p style="margin:0 0 2px;font-size:14px;font-weight:700;line-height:1.4;color:${EMAIL_COLORS.ink};">
                  NextSpan Structures
                </p>
                <p style="margin:0;font-size:12px;line-height:1.4;letter-spacing:0.04em;text-transform:uppercase;color:${EMAIL_COLORS.muted};">
                  Engineering &amp; Sales
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

function buildOriginalInquiryPanel(options: { subject: string; message: string }) {
  const safeMessage = escapeHtml(options.message);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 8px;">
      <tr>
        <td style="padding:18px 18px 16px;background-color:${EMAIL_COLORS.soft};border:1px solid ${EMAIL_COLORS.border};font-family:${EMAIL_FONT};">
          <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${EMAIL_COLORS.muted};">
            Your original inquiry
          </p>
          <p style="margin:0 0 10px;font-size:14px;font-weight:600;line-height:1.4;color:${EMAIL_COLORS.ink};">
            ${escapeHtml(options.subject)}
          </p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:${EMAIL_COLORS.body};white-space:pre-wrap;word-break:break-word;">${safeMessage}</p>
        </td>
      </tr>
    </table>
  `;
}

function buildEmailCtaRow(
  buttons: Array<{
    label: string;
    url: string;
    variant: "primary" | "secondary";
  }>,
) {
  if (buttons.length === 0) return "";

  const cells = buttons
    .map((button, index) => {
      const isPrimary = button.variant === "primary";
      const bg = isPrimary ? EMAIL_COLORS.accent : EMAIL_COLORS.soft;
      const color = isPrimary ? "#ffffff" : EMAIL_COLORS.ink;
      const border = isPrimary
        ? `background-color:${bg};`
        : `background-color:${bg};border:1px solid ${EMAIL_COLORS.border};`;
      const paddingLeft = index > 0 ? "padding-left:10px;" : "";

      return `
        <td style="${paddingLeft}">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="border-radius:8px;${border}">
                <a href="${escapeHtml(button.url)}"
                   style="display:inline-block;padding:12px 18px;font-family:${EMAIL_FONT};font-size:14px;font-weight:600;line-height:1;color:${color};text-decoration:none;border-radius:8px;">
                  ${escapeHtml(button.label)}
                </a>
              </td>
            </tr>
          </table>
        </td>
      `;
    })
    .join("");

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      <tr>
        ${cells}
      </tr>
    </table>
  `;
}

function buildReplyMailto(options: { to: string; subject: string; body: string }) {
  return `mailto:${options.to}?subject=${encodeURIComponent(options.subject)}&body=${encodeURIComponent(options.body)}`;
}

function getInquiriesInboxUrl() {
  const base = process.env.APP_BASE_URL?.replace(/\/$/, "");
  if (!base) return null;
  return `${base}/backoffice/portal/inquiries`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
