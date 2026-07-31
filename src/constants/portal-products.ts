export type PortalProductCta = {
  label: string;
  href: string;
};

export type PortalProduct = {
  slug: string;
  name: string;
  description: string;
  productCode: string;
  structureType: string;
  tagline: string;
  image: string;
  /** When set, card CTA uses this instead of Build & Order. */
  cta?: PortalProductCta;
};

export const PORTAL_PRODUCTS: PortalProduct[] = [
  {
    slug: "vetro",
    name: "Vetro",
    structureType: "Full cantilever",
    tagline: "One bold roof plane, zero compromise on sightlines",
    description:
      "Structural steel carport built for long-lasting durability and strength, a single rear column line carries an uninterrupted solar canopy.",
    productCode: "VETRO",
    image: "/images/portal/portal-product-vetro.png",
  },
  {
    slug: "carson",
    name: "Carson",
    structureType: "T-span",
    tagline: "Maximum coverage per footing",
    description:
      "High-tensile sheet metal carport formed to sustain heavy solar panel structures at a low cost, symmetric central-column design.",
    productCode: "CARSON",
    image: "/images/portal/portal-product-carson.png",
  },
  {
    slug: "luise",
    name: "Luise",
    structureType: "Semi cantilever",
    tagline: "Architectural presence for signature sites",
    description:
      "Castellated structural steel carport for windy areas that require high strength, Y-columns and an airy, premium canopy profile.",
    productCode: "LUISE",
    image: "/images/portal/portal-product-luise.png",
  },
];

/** Contact-only card shown on home and carports catalog (not buildable). */
export const PORTAL_CUSTOM_CARPORT: PortalProduct = {
  slug: "custom",
  name: "Custom Carport",
  structureType: "Custom Carport",
  tagline: "Tailored to your site and requirements",
  description:
    "Please contact our team to help you create and configure your next carport.",
  productCode: "CUSTOM",
  image: "/images/portal/portal-product-vetro.png",
  cta: {
    label: "Contact US",
    href: "/contact",
  },
};

export const PORTAL_CARPORT_PAGE_PRODUCTS: PortalProduct[] = [
  ...PORTAL_PRODUCTS,
  PORTAL_CUSTOM_CARPORT,
];

export function getPortalProduct(slug: string) {
  return PORTAL_PRODUCTS.find((p) => p.slug === slug.toLowerCase());
}
