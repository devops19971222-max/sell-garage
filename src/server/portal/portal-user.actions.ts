"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

const PORTAL_USERS_PATH = "/backoffice/portal/users";

export async function setPortalUserBlockedAction(
  id: string,
  blocked: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await db.user.update({
      where: { id },
      data: { blocked },
    });
    revalidatePath(PORTAL_USERS_PATH);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update user";
    return { ok: false, error: message };
  }
}

export async function deletePortalUserAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await db.user.delete({ where: { id } });
    revalidatePath(PORTAL_USERS_PATH);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove user";
    return { ok: false, error: message };
  }
}
