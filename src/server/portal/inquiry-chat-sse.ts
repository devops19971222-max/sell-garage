import {
  subscribeToInquiryChat,
  trackPortalViewer,
} from "@/server/portal/inquiry-chat-events";
import type { SerializedChatMessage } from "@/domain/inquiry-chat";

type CreateInquiryChatSseStreamOptions = {
  /** When true, counts toward customer "online" presence for email decisions. */
  trackAsPortalViewer?: boolean;
};

export function createInquiryChatSseStream(
  inquiryId: string,
  options: CreateInquiryChatSseStreamOptions = {},
) {
  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let releasePortalViewer: (() => void) | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      send("ready", { inquiryId });

      const onMessage = (message: SerializedChatMessage) => {
        send("message", message);
      };

      unsubscribe = subscribeToInquiryChat(inquiryId, onMessage);
      if (options.trackAsPortalViewer) {
        releasePortalViewer = trackPortalViewer(inquiryId);
      }

      heartbeat = setInterval(() => {
        send("ping", { t: Date.now() });
      }, 15000);
    },
    cancel() {
      closed = true;
      if (heartbeat) clearInterval(heartbeat);
      unsubscribe?.();
      releasePortalViewer?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
