import type { QuoteStatus } from "@prisma/client";

export function quoteStatusUpdateData(
  status: QuoteStatus,
  current?: { status: QuoteStatus; acceptedAt: Date | null },
) {
  const data: { status: QuoteStatus; acceptedAt?: Date | null } = { status };

  // acceptedAt marks deposit-confirmed acceptance, not contract signing.
  if (status === "ACCEPTED" && current?.status !== "ACCEPTED") {
    data.acceptedAt = new Date();
  }

  if (status !== "ACCEPTED" && current?.acceptedAt) {
    data.acceptedAt = null;
  }

  return data;
}
