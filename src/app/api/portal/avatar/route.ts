import { getPortalUser } from "@/lib/portal-auth";
import {
  deletePortalAvatarFile,
  PORTAL_AVATAR_MAX_BYTES,
  PORTAL_AVATAR_MIME_TYPES,
  savePortalAvatarFile,
} from "@/lib/portal-avatar";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import { updatePortalUserAvatarUrl } from "@/server/portal/profile.repository";

export async function POST(request: Request) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("avatar");

  if (!(file instanceof File)) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  if (!PORTAL_AVATAR_MIME_TYPES.has(file.type)) {
    return Response.json(
      { error: "Use a JPG, PNG, WEBP, or GIF image." },
      { status: 400 },
    );
  }

  if (file.size > PORTAL_AVATAR_MAX_BYTES) {
    return Response.json({ error: "Image must be 2 MB or smaller." }, { status: 400 });
  }

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const avatarUrl = await savePortalAvatarFile(user.id, file.type, bytes, user.avatarUrl);

    const updated = await updatePortalUserAvatarUrl(user.id, avatarUrl);

    return Response.json({ ok: true, user: updated });
  } catch (error) {
    await recordUnexpectedError({
      source: "portal/avatar",
      error,
      route: "/api/portal/avatar",
      userId: user.id,
      meta: { action: "upload" },
    });
    const message =
      error instanceof Error ? error.message : "Could not upload your photo. Please try again.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  if (!user.avatarUrl) {
    return Response.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name, avatarUrl: null },
    });
  }

  try {
    await deletePortalAvatarFile(user.avatarUrl);

    const updated = await updatePortalUserAvatarUrl(user.id, null);

    return Response.json({ ok: true, user: updated });
  } catch (error) {
    await recordUnexpectedError({
      source: "portal/avatar",
      error,
      route: "/api/portal/avatar",
      userId: user.id,
      meta: { action: "delete" },
    });
    const message =
      error instanceof Error ? error.message : "Could not remove your photo. Please try again.";
    return Response.json({ error: message }, { status: 500 });
  }
}
