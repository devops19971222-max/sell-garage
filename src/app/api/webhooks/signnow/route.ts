import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import { markQuoteSignedBySignNowDocument } from "@/server/signnow/order-quote";

function collectDocumentIds(payload: unknown): string[] {
  const ids = new Set<string>();

  function maybeAdd(value: unknown) {
    if (typeof value === "string" && value.trim()) {
      ids.add(value.trim());
    }
  }

  function visit(value: unknown) {
    if (!value || typeof value !== "object") return;

    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }

    const record = value as Record<string, unknown>;
    maybeAdd(record.document_id);
    maybeAdd(record.documentId);
    maybeAdd(record.doc_id);

    if (typeof record.content === "object" && record.content) {
      const content = record.content as Record<string, unknown>;
      maybeAdd(content.document_id);
      maybeAdd(content.documentId);
      maybeAdd(content.id);
    }

    if (typeof record.data === "object" && record.data) {
      visit(record.data);
    }

    if (typeof record.document === "object" && record.document) {
      const document = record.document as Record<string, unknown>;
      maybeAdd(document.id);
      maybeAdd(document.document_id);
    }
  }

  visit(payload);
  return [...ids];
}

function isCompletionEvent(payload: unknown) {
  if (!payload || typeof payload !== "object") return true;
  const record = payload as Record<string, unknown>;
  const metaEvent =
    typeof record.meta === "object" &&
    record.meta &&
    typeof (record.meta as { event?: unknown }).event === "string"
      ? (record.meta as { event: string }).event
      : "";
  const event =
    (typeof record.event === "string" && record.event) ||
    metaEvent ||
    (typeof record.type === "string" && record.type) ||
    "";

  if (!event) return true;
  return /complete|finish|signed/i.test(event);
}

export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => null);
    if (!payload) {
      return Response.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (!isCompletionEvent(payload)) {
      return Response.json({ ok: true, ignored: true });
    }

    const documentIds = collectDocumentIds(payload);
    const updated: string[] = [];

    for (const documentId of documentIds) {
      const quote = await markQuoteSignedBySignNowDocument(documentId);
      if (quote) updated.push(quote.id);
    }

    return Response.json({ ok: true, updatedQuoteIds: updated });
  } catch (error) {
    await recordUnexpectedError({
      source: "signnow-webhook",
      error,
      route: "/api/webhooks/signnow",
    });
    const message =
      error instanceof Error ? error.message : "Failed to process SignNow webhook";
    return Response.json({ error: message }, { status: 500 });
  }
}
