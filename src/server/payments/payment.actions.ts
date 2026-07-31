"use server";

import { HISTORY_PREFIX, PORTAL_MGMT_PREFIX } from "@/lib/backoffice-sections";
import {
  approveManualBankPayment,
  PaymentError,
  rejectManualBankPayment,
} from "@/server/payments/payment.service";
import { revalidatePath } from "next/cache";

function revalidatePaymentReviewPaths(quoteId: string) {
  revalidatePath(`${HISTORY_PREFIX}/pay-quote`);
  revalidatePath(`${PORTAL_MGMT_PREFIX}/payments`);
  revalidatePath(`${PORTAL_MGMT_PREFIX}/quotes`);
  revalidatePath(`${PORTAL_MGMT_PREFIX}/quotes/${quoteId}`);
  revalidatePath(`/quotes/${quoteId}`);
  revalidatePath(`/quotes/${quoteId}/payment`);
}

export async function approveManualPaymentAction(
  paymentId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const payment = await approveManualBankPayment(paymentId);
    revalidatePaymentReviewPaths(payment.quoteId);
    return { ok: true };
  } catch (error) {
    if (error instanceof PaymentError) {
      return { ok: false, error: error.message };
    }
    const message = error instanceof Error ? error.message : "Failed to approve payment";
    return { ok: false, error: message };
  }
}

export async function rejectManualPaymentAction(
  paymentId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const payment = await rejectManualBankPayment(paymentId);
    revalidatePaymentReviewPaths(payment.quoteId);
    return { ok: true };
  } catch (error) {
    if (error instanceof PaymentError) {
      return { ok: false, error: error.message };
    }
    const message = error instanceof Error ? error.message : "Failed to reject payment";
    return { ok: false, error: message };
  }
}
