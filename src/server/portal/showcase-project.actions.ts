"use server";

import {
  createShowcaseProject,
  deleteShowcaseProject,
  getShowcaseProjectById,
  updateShowcaseProject,
} from "@/server/portal/showcase-projects.repository";
import { showcaseProjectInputSchema } from "@/server/portal/showcase-project.schema";
import { deletePortalShowcaseImageFile } from "@/lib/portal-showcase-image";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

const BACKOFFICE_PATH = "/backoffice/portal/projects";

function revalidateShowcasePaths() {
  revalidatePath(BACKOFFICE_PATH);
  revalidatePath("/projects");
  revalidatePath("/");
}

function mapPrismaError(error: unknown, fallback: string) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return "A project with this slug already exists";
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export async function createShowcaseProjectAction(
  input: unknown,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const parsed = showcaseProjectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const created = await createShowcaseProject(parsed.data);
    revalidateShowcasePaths();
    return { ok: true, id: created.id };
  } catch (error) {
    return { ok: false, error: mapPrismaError(error, "Failed to create project") };
  }
}

export async function updateShowcaseProjectAction(
  id: string,
  input: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!id?.trim()) {
    return { ok: false, error: "Project id is required" };
  }

  const parsed = showcaseProjectInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const existing = await getShowcaseProjectById(id);
    if (!existing) {
      return { ok: false, error: "Project not found" };
    }

    await updateShowcaseProject(id, parsed.data);

    if (existing.imageUrl !== parsed.data.imageUrl) {
      await deletePortalShowcaseImageFile(existing.imageUrl);
    }

    revalidateShowcasePaths();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapPrismaError(error, "Failed to update project") };
  }
}

export async function deleteShowcaseProjectAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!id?.trim()) {
    return { ok: false, error: "Project id is required" };
  }

  try {
    const existing = await getShowcaseProjectById(id);
    if (!existing) {
      return { ok: false, error: "Project not found" };
    }

    await deleteShowcaseProject(id);
    await deletePortalShowcaseImageFile(existing.imageUrl);
    revalidateShowcasePaths();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapPrismaError(error, "Failed to delete project") };
  }
}
