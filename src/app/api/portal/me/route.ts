import { getPortalUser } from "@/lib/portal-auth";
import { hashPassword, verifyPassword } from "@/lib/portal-password";
import {
  findUserPasswordHash,
  updatePortalUserProfile,
} from "@/server/portal/profile.repository";
import { portalProfileUpdateSchema } from "@/server/portal/schemas";

export async function GET() {
  const user = await getPortalUser();
  return Response.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = portalProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { name, currentPassword, newPassword } = parsed.data;
  const updateData: { name?: string; passwordHash?: string } = {};

  if (name !== undefined) {
    updateData.name = name;
  }

  if (currentPassword && newPassword) {
    const stored = await findUserPasswordHash(user.id);

    if (!stored || !(await verifyPassword(currentPassword, stored.passwordHash))) {
      return Response.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    updateData.passwordHash = await hashPassword(newPassword);
  }

  const updated = await updatePortalUserProfile(user.id, updateData);

  return Response.json({ ok: true, user: updated });
}
