import { db } from "@/lib/db";
import { backfillPortalLoginEventsFromLastLogin } from "@/server/portal/login-events";

export async function listPortalLoginEvents() {
  await backfillPortalLoginEventsFromLastLogin();

  return db.portalLoginEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true,
      email: true,
      success: true,
      reason: true,
      userAgent: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function listPortalPaymentHistory() {
  return db.payment.findMany({
    orderBy: [{ paidAt: "desc" }, { createdAt: "desc" }],
    take: 500,
    where: {
      quote: {
        userId: { not: null },
      },
    },
    select: {
      id: true,
      amountUsd: true,
      currency: true,
      status: true,
      method: true,
      paidAt: true,
      createdAt: true,
      stripePaymentIntentId: true,
      quote: {
        select: {
          id: true,
          reference: true,
          customerName: true,
          customerCompany: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
}

export async function listUnexpectedErrorEvents() {
  return db.unexpectedErrorEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true,
      source: true,
      message: true,
      stack: true,
      route: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}
