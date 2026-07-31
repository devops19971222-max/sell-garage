"use server";

import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";
import { deleteQuote, updateQuoteStatus } from "@/server/quotes/quote.repository";
import { revalidatePath } from "next/cache";

function revalidateQuoteListPaths() {
  revalidatePath(`${LOGIC_TEST_PREFIX}/quotes`);
  revalidatePath("/backoffice/portal/quotes");
}

export async function deleteQuoteAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await deleteQuote(id);
    revalidateQuoteListPaths();
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove quote";
    return { ok: false, error: message };
  }
}

export async function rejectQuoteAction(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await updateQuoteStatus(id, "REJECTED");
    revalidateQuoteListPaths();
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to reject quote";
    return { ok: false, error: message };
  }
}
