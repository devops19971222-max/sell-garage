import { calculateMultiBuildingQuoteFromDb } from "@/server/quotes/quote-pricing.service";
import type { PortalUser } from "@/lib/portal-auth";
import type {
  UpdatePortalQuoteContactInput,
  UpdatePortalQuoteSiteInput,
} from "@/lib/quote-contact-validation";
import { db } from "@/lib/db";
import { textOrNull } from "@/lib/text";
import type { Prisma, QuoteStatus } from "@prisma/client";
import type { CreateQuoteInput } from "@/server/pricing/types";
import { createQuote, deleteQuote, getQuoteById } from "@/server/quotes/quote.repository";

type QuoteOwnershipFields = {
  userId: string | null;
  email: string | null;
};

const portalProjectListSelect = {
  id: true,
  reference: true,
  status: true,
  productCode: true,
  structureType: true,
  parkingSpaces: true,
  sellingPriceUsd: true,
  updatedAt: true,
  streetName: true,
  exteriorNumber: true,
  city: true,
  state: true,
  zipCode: true,
  payments: {
    where: {
      status: { in: ["SUCCEEDED", "PROCESSING"] },
    },
    select: {
      status: true,
      method: true,
      amountUsd: true,
    },
    orderBy: { createdAt: "desc" as const },
  },
} satisfies Prisma.QuoteSelect;

export type PortalProjectListItem = Prisma.QuoteGetPayload<{
  select: typeof portalProjectListSelect;
}>;

export function portalQuoteOwnershipWhere(user: {
  id: string;
  email: string;
}): Prisma.QuoteWhereInput {
  return {
    OR: [
      { user: { is: { id: user.id } } },
      { email: { equals: user.email, mode: "insensitive" } },
    ],
  };
}

export function quoteBelongsToUser(quote: QuoteOwnershipFields, user: PortalUser) {
  if (quote.userId === user.id) return true;
  const quoteEmail = quote.email?.trim().toLowerCase();
  return Boolean(quoteEmail && quoteEmail === user.email.toLowerCase());
}

export async function listPortalQuotesForUser(
  user: PortalUser,
  options?: { status?: QuoteStatus | QuoteStatus[] },
) {
  const statusFilter = options?.status
    ? {
        status: Array.isArray(options.status) ? { in: options.status } : options.status,
      }
    : {};

  return db.quote.findMany({
    where: {
      ...portalQuoteOwnershipWhere(user),
      ...statusFilter,
    },
    orderBy: { updatedAt: "desc" },
    select: portalProjectListSelect,
    take: 50,
  });
}

export async function getPortalQuote(id: string, user: PortalUser) {
  const quote = await getQuoteById(id);
  if (!quote || !quoteBelongsToUser(quote, user)) return null;
  return quote;
}

export async function createPortalQuote(input: CreateQuoteInput, user: PortalUser) {
  const calculation = await calculateMultiBuildingQuoteFromDb(input.buildings, {
    state: input.state,
  });

  return createQuote(
    {
      ...input,
      customerName: input.customerName || user.name,
      email: input.email || user.email,
    },
    calculation,
    { userId: user.id },
  );
}

function assertPortalQuoteEditable(quote: { status: QuoteStatus }) {
  if (quote.status === "SIGNED" || quote.status === "ACCEPTED") {
    throw new Error("Site address and contact cannot be changed after the contract is signed");
  }
}

export async function updatePortalQuoteSite(
  id: string,
  user: PortalUser,
  input: UpdatePortalQuoteSiteInput,
) {
  const quote = await getPortalQuote(id, user);
  if (!quote) return null;
  assertPortalQuoteEditable(quote);

  return db.quote.update({
    where: { id },
    data: {
      projectName: textOrNull(input.projectName),
      streetName: textOrNull(input.streetName),
      exteriorNumber: textOrNull(input.exteriorNumber),
      city: input.city,
      state: input.state,
      zipCode: textOrNull(input.zipCode),
      deliveryReference: textOrNull(input.deliveryReference),
      deliveryOther: textOrNull(input.deliveryOther),
    },
    include: { buildings: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function updatePortalQuoteContact(
  id: string,
  user: PortalUser,
  input: UpdatePortalQuoteContactInput,
) {
  const quote = await getPortalQuote(id, user);
  if (!quote) return null;
  assertPortalQuoteEditable(quote);

  return db.quote.update({
    where: { id },
    data: {
      customerCompany: textOrNull(input.customerCompany),
      customerAddress: textOrNull(input.customerAddress),
      customerCity: input.customerCity,
      customerState: input.customerState,
      customerZipCode: textOrNull(input.customerZipCode),
      customerInteriorNumber: textOrNull(input.customerInteriorNumber),
      telephone: textOrNull(input.telephone),
    },
    include: { buildings: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function deletePortalQuote(id: string, user: PortalUser) {
  const quote = await getPortalQuote(id, user);
  if (!quote) return null;

  await deleteQuote(id);
  return quote;
}
