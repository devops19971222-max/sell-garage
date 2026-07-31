import { normalizePortalQuoteFormData, type PortalQuoteFormData } from "@/lib/quote-contact-validation";

export type PortalQuoteContactSnapshot = {
  id: string;
  deliveredOnSite: boolean;
  installedOnSite: boolean;
  projectName: string | null;
  streetName: string | null;
  exteriorNumber: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  deliveryReference: string | null;
  deliveryOther: string | null;
  customerName: string | null;
  customerCompany: string | null;
  customerAddress: string | null;
  customerCity: string | null;
  customerState: string | null;
  customerZipCode: string | null;
  customerInteriorNumber: string | null;
  telephone: string | null;
  email: string | null;
};

export function serializePortalQuoteContact(
  quote: PortalQuoteContactSnapshot,
): PortalQuoteContactSnapshot {
  return {
    id: quote.id,
    deliveredOnSite: quote.deliveredOnSite,
    installedOnSite: quote.installedOnSite,
    projectName: quote.projectName,
    streetName: quote.streetName,
    exteriorNumber: quote.exteriorNumber,
    city: quote.city,
    state: quote.state,
    zipCode: quote.zipCode,
    deliveryReference: quote.deliveryReference,
    deliveryOther: quote.deliveryOther,
    customerName: quote.customerName,
    customerCompany: quote.customerCompany,
    customerAddress: quote.customerAddress,
    customerCity: quote.customerCity,
    customerState: quote.customerState,
    customerZipCode: quote.customerZipCode,
    customerInteriorNumber: quote.customerInteriorNumber,
    telephone: quote.telephone,
    email: quote.email,
  };
}

export function quoteToPortalFormData(quote: PortalQuoteContactSnapshot): PortalQuoteFormData {
  return normalizePortalQuoteFormData({
    deliveredOnSite: quote.deliveredOnSite,
    installedOnSite: quote.installedOnSite,
    projectName: quote.projectName ?? "",
    streetName: quote.streetName ?? "",
    exteriorNumber: quote.exteriorNumber ?? "",
    city: quote.city ?? "",
    state: quote.state ?? "",
    zipCode: quote.zipCode ?? "",
    deliveryReference: quote.deliveryReference ?? "",
    deliveryOther: quote.deliveryOther ?? "",
    customerName: quote.customerName ?? "",
    customerCompany: quote.customerCompany ?? "",
    customerAddress: quote.customerAddress ?? "",
    customerCity: quote.customerCity ?? "",
    customerState: quote.customerState ?? "",
    customerZipCode: quote.customerZipCode ?? "",
    customerInteriorNumber: quote.customerInteriorNumber ?? "",
    telephone: quote.telephone ?? "",
    email: quote.email ?? "",
  });
}
