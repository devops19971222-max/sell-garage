import type { PortalLoginHistoryRow } from "@/components/portal/portal-login-history-table";
import type { PortalPaymentHistoryRow } from "@/components/portal/portal-payment-history-table";
import type { UnexpectedErrorHistoryRow } from "@/components/portal/unexpected-error-history-table";
import { resolvePortalLoginDevice } from "@/lib/portal-login-device";
import {
  listPortalLoginEvents,
  listPortalPaymentHistory,
  listUnexpectedErrorEvents,
} from "@/server/portal/history.repository";

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

function loginReasonLabel(success: boolean, reason: string | null) {
  if (success) return "—";
  switch (reason) {
    case "invalid_credentials":
      return "Invalid credentials";
    case "blocked":
      return "Blocked";
    case "unverified":
      return "Unverified email";
    default:
      return reason ? reason.replaceAll("_", " ") : "—";
  }
}

function paymentStatusLabel(status: string, method: string | null) {
  switch (status) {
    case "SUCCEEDED":
      return "Succeeded";
    case "PROCESSING":
      if (method === "WIRE" || method === "MANUAL_ACH") {
        return "Awaiting review";
      }
      return "Processing";
    case "PENDING":
      return "Pending";
    case "FAILED":
      return "Failed";
    case "CANCELED":
      return "Canceled";
    default:
      return status;
  }
}

function isReviewableManualPayment(status: string, method: string | null) {
  return status === "PROCESSING" && (method === "WIRE" || method === "MANUAL_ACH");
}

function paymentMethodLabel(method: string | null) {
  if (!method) return "—";
  switch (method) {
    case "CARD":
      return "Card";
    case "ACH":
      return "ACH";
    case "WIRE":
      return "Wire";
    case "MANUAL_ACH":
      return "Manual ACH";
    default:
      return method;
  }
}

function customerLabel(customerName: string | null, customerCompany: string | null) {
  const parts = [customerName, customerCompany].filter(Boolean);
  return parts.join(" · ");
}

export async function loadPortalLoginHistoryRows(): Promise<PortalLoginHistoryRow[]> {
  try {
    const loginEvents = await listPortalLoginEvents();
    return loginEvents.map((event) => ({
      id: event.id,
      email: event.email,
      userName: event.user?.name ?? null,
      success: event.success,
      reason: event.reason,
      reasonLabel: loginReasonLabel(event.success, event.reason),
      device: resolvePortalLoginDevice(event.userAgent),
      createdAt: event.createdAt.toISOString(),
      createdAtLabel: formatDateTime(event.createdAt),
    }));
  } catch {
    return [];
  }
}

export async function loadPortalPaymentHistoryRows(): Promise<PortalPaymentHistoryRow[]> {
  try {
    const payments = await listPortalPaymentHistory();
    return payments.map((payment) => {
      const occurredAt = payment.paidAt ?? payment.createdAt;
      return {
        id: payment.id,
        quoteId: payment.quote.id,
        quoteReference: payment.quote.reference,
        portalUserName: payment.quote.user?.name ?? null,
        portalUserEmail: payment.quote.user?.email ?? null,
        customerLabel: customerLabel(
          payment.quote.customerName,
          payment.quote.customerCompany,
        ),
        amountUsd: Number(payment.amountUsd),
        status: payment.status,
        statusLabel: paymentStatusLabel(payment.status, payment.method),
        method: payment.method,
        methodLabel: paymentMethodLabel(payment.method),
        reviewable: isReviewableManualPayment(payment.status, payment.method),
        occurredAt: occurredAt.toISOString(),
        occurredAtLabel: formatDateTime(occurredAt),
      };
    });
  } catch {
    return [];
  }
}

export async function loadUnexpectedErrorHistoryRows(): Promise<UnexpectedErrorHistoryRow[]> {
  try {
    const events = await listUnexpectedErrorEvents();
    return events.map((event) => ({
      id: event.id,
      source: event.source,
      message: event.message,
      stack: event.stack,
      route: event.route,
      userName: event.user?.name ?? null,
      userEmail: event.user?.email ?? null,
      createdAt: event.createdAt.toISOString(),
      createdAtLabel: formatDateTime(event.createdAt),
    }));
  } catch (error) {
    // Missing table / stale Prisma client must not look like "no errors yet".
    console.error("[history] failed to load unexpected error events", error);
    return [];
  }
}
