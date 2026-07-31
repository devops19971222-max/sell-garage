function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

export function getSignNowConfig() {
  return {
    apiBaseUrl: (process.env.SIGNNOW_API_BASE_URL ?? "https://api.signnow.com").replace(
      /\/$/,
      "",
    ),
    basicAuthToken: requiredEnv("SIGNNOW_BASIC_AUTH_TOKEN"),
    username: requiredEnv("SIGNNOW_USERNAME"),
    password: requiredEnv("SIGNNOW_PASSWORD"),
    senderEmail: requiredEnv("SIGNNOW_SENDER_EMAIL"),
    appBaseUrl: process.env.APP_BASE_URL?.replace(/\/$/, "") ?? null,
    /**
     * Document group template id from:
     * app.signnow.com/webapp/document-group-template/{id}/...
     */
    documentGroupTemplateId:
      process.env.SIGNNOW_DOCUMENT_GROUP_TEMPLATE_ID?.trim() || null,
    /** Optional: regular document template id (fallback). */
    templateId: process.env.SIGNNOW_TEMPLATE_ID?.trim() || null,
    /** Optional: look up regular template by name in Templates folder. */
    templateName: process.env.SIGNNOW_TEMPLATE_NAME?.trim() || null,
    /**
     * Optional brand id with welcome modal hidden.
     * If unset, a brand named "NextSpan Portal" is created/reused automatically.
     */
    brandId: process.env.SIGNNOW_BRAND_ID?.trim() || null,
  };
}
