import {
  PORTAL_SHOWCASE_IMAGE_MAX_BYTES,
  PORTAL_SHOWCASE_IMAGE_MIME_TYPES,
  savePortalShowcaseImageFile,
} from "@/lib/portal-showcase-image";
import { recordUnexpectedError } from "@/server/errors/unexpected-error-events";
import {
  getShowcaseProjectById,
  updateShowcaseProjectImageUrl,
} from "@/server/portal/showcase-projects.repository";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("image");
  const projectIdRaw = formData?.get("projectId");
  const projectId = typeof projectIdRaw === "string" ? projectIdRaw.trim() : "";

  if (!(file instanceof File)) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  if (!PORTAL_SHOWCASE_IMAGE_MIME_TYPES.has(file.type)) {
    return Response.json(
      { error: "Use a JPG, PNG, WEBP, or GIF image." },
      { status: 400 },
    );
  }

  if (file.size > PORTAL_SHOWCASE_IMAGE_MAX_BYTES) {
    return Response.json({ error: "Image must be 4 MB or smaller." }, { status: 400 });
  }

  try {
    let previousUrl: string | null = null;
    let projectKey = `draft-${randomUUID()}`;

    if (projectId) {
      const existing = await getShowcaseProjectById(projectId);
      if (!existing) {
        return Response.json({ error: "Project not found" }, { status: 404 });
      }
      previousUrl = existing.imageUrl;
      projectKey = existing.id;
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const imageUrl = await savePortalShowcaseImageFile(
      projectKey,
      file.type,
      bytes,
      previousUrl,
    );

    if (projectId) {
      await updateShowcaseProjectImageUrl(projectId, imageUrl);
      revalidatePath("/backoffice/portal/projects");
      revalidatePath("/projects");
      revalidatePath("/");
    }

    return Response.json({ ok: true, imageUrl });
  } catch (error) {
    await recordUnexpectedError({
      source: "backoffice/showcase-projects/upload",
      error,
      route: "/api/backoffice/portal/showcase-projects/upload",
      meta: projectId ? { projectId } : undefined,
    });
    const message =
      error instanceof Error ? error.message : "Could not upload image. Please try again.";
    return Response.json({ error: message }, { status: 500 });
  }
}
