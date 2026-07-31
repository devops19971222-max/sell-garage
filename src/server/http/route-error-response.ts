import { ZodError } from "zod";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";

type RouteErrorOptions = {
  source?: string;
  route?: string;
  userId?: string | null;
};

export async function routeErrorResponse(
  error: unknown,
  fallbackMessage: string,
  options?: RouteErrorOptions,
) {
  if (error instanceof ZodError) {
    return Response.json(
      { error: "Invalid input", details: error.flatten() },
      { status: 400 },
    );
  }

  await recordUnexpectedError({
    source: options?.source ?? "api",
    error,
    route: options?.route,
    userId: options?.userId,
    meta: { fallbackMessage },
  });

  return Response.json({ error: fallbackMessage }, { status: 500 });
}
