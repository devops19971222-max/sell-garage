"use server";

import {
  markContactInquiryRead,
  markContactInquiryUnread,
} from "@/server/portal/contact-inquiries.repository";
import { revalidatePath } from "next/cache";

const PORTAL_INQUIRIES_PATH = "/backoffice/portal/inquiries";

export async function markContactInquiryReadAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await markContactInquiryRead(id);
    revalidatePath(PORTAL_INQUIRIES_PATH);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to mark inquiry as read";
    return { ok: false, error: message };
  }
}

export async function markContactInquiryUnreadAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await markContactInquiryUnread(id);
    revalidatePath(PORTAL_INQUIRIES_PATH);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to mark inquiry as unread";
    return { ok: false, error: message };
  }
}
