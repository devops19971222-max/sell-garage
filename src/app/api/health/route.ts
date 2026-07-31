import { db } from "@/lib/db";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database connection failed";
    return Response.json({ status: "error", database: "disconnected", message }, { status: 503 });
  }
}
