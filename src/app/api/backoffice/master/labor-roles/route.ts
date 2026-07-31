import {
  createLaborRole,
  listLaborRoles,
} from "@/server/admin/labor.repository";
import { laborRoleSchema } from "@/server/admin/schemas";
import { routeErrorResponse } from "@/server/http/route-error-response";

export async function GET() {
  const rows = await listLaborRoles();
  return Response.json(rows);
}

export async function POST(request: Request) {
  try {
    const body = laborRoleSchema.parse(await request.json());
    const row = await createLaborRole(body);
    return Response.json(row, { status: 201 });
  } catch (error) {
    return routeErrorResponse(error, "Failed to create labor role");
  }
}
