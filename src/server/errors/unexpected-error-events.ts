import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export type RecordUnexpectedErrorInput = {
  source: string;
  error: unknown;
  route?: string | null;
  userId?: string | null;
  meta?: Record<string, unknown> | null;
};

function toErrorParts(error: unknown): { message: string; stack: string | null } {
  if (error instanceof Error) {
    return {
      message: error.message || "Unexpected error",
      stack: error.stack ?? null,
    };
  }
  if (typeof error === "string" && error.trim()) {
    return { message: error, stack: null };
  }
  try {
    return { message: JSON.stringify(error), stack: null };
  } catch {
    return { message: "Unexpected error", stack: null };
  }
}

/** Persist an unexpected failure for backoffice History. Never throws. */
export async function recordUnexpectedError(input: RecordUnexpectedErrorInput) {
  const { message, stack } = toErrorParts(input.error);

  try {
    await db.unexpectedErrorEvent.create({
      data: {
        source: input.source,
        message: message.slice(0, 2000),
        stack: stack ? stack.slice(0, 8000) : null,
        route: input.route ?? null,
        userId: input.userId ?? null,
        meta:
          input.meta == null
            ? undefined
            : (input.meta as Prisma.InputJsonValue),
      },
    });
  } catch (persistError) {
    console.error("[unexpected-error-event] failed to record", persistError);
  }

  console.error(`[${input.source}]`, message, stack ?? "");
}
