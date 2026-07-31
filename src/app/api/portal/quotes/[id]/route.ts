import { getPortalUser } from "@/lib/portal-auth";
import { patchPortalQuoteSchema } from "@/server/quotes/quote.schema";
import {
  deletePortalQuote,
  updatePortalQuoteContact,
  updatePortalQuoteSite,
} from "@/server/portal/quotes";
import { ZodError } from "zod";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const quote = await deletePortalQuote(id, user);

    if (!quote) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

    return Response.json({ ok: true, reference: quote.reference });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove quote";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getPortalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = patchPortalQuoteSchema.parse(await request.json());

    const quote =
      body.section === "site"
        ? await updatePortalQuoteSite(id, user, {
            projectName: body.projectName,
            streetName: body.streetName,
            exteriorNumber: body.exteriorNumber,
            city: body.city,
            state: body.state,
            zipCode: body.zipCode,
            deliveryReference: body.deliveryReference,
            deliveryOther: body.deliveryOther,
          })
        : await updatePortalQuoteContact(id, user, {
            customerCompany: body.customerCompany,
            customerAddress: body.customerAddress,
            customerCity: body.customerCity,
            customerState: body.customerState,
            customerZipCode: body.customerZipCode,
            customerInteriorNumber: body.customerInteriorNumber,
            telephone: body.telephone,
          });

    if (!quote) {
      return Response.json({ error: "Quote not found" }, { status: 404 });
    }

    return Response.json(quote);
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json(
        { error: "Invalid quote input", details: error.flatten() },
        { status: 400 },
      );
    }

    const message = error instanceof Error ? error.message : "Failed to update quote";
    const locked =
      error instanceof Error &&
      error.message.includes("cannot be changed after the contract is signed");
    return Response.json({ error: message }, { status: locked ? 403 : 500 });
  }
}
