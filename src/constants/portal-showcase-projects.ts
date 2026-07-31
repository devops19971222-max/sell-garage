import { PORTAL_IMAGES } from "@/constants/portal-images";

export type PortalShowcaseProject = {
  slug: string;
  title: string;
  location: string;
  productLine: string;
  structureType: string;
  description: string;
  image: string;
  stats: readonly { label: string; value: string }[];
};

/** Fallback/seed data. Live portal content is managed in Back Office → Project management. */
export const PORTAL_SHOWCASE_PROJECTS: PortalShowcaseProject[] = [
  {
    slug: "austin-medical-campus",
    title: "Austin Medical Campus",
    location: "Austin, TX",
    productLine: "Vetro",
    structureType: "Full cantilever",
    description:
      "A 240-space solar canopy over staff and visitor parking — engineered for high wind exposure and seamless EPC integration.",
    image: PORTAL_IMAGES.products.vetro,
    stats: [
      { label: "Parking spaces", value: "240" },
      { label: "Solar ready", value: "Yes" },
    ],
  },
  {
    slug: "phoenix-distribution-hub",
    title: "Phoenix Distribution Hub",
    location: "Phoenix, AZ",
    productLine: "Carson",
    structureType: "T-span",
    description:
      "Symmetric T-span structures across a fleet yard, maximizing coverage per footing for a cost-driven industrial rollout.",
    image: PORTAL_IMAGES.products.carson,
    stats: [
      { label: "Parking spaces", value: "180" },
      { label: "Span", value: "Double" },
    ],
  },
  {
    slug: "miami-hospitality-resort",
    title: "Miami Hospitality Resort",
    location: "Miami, FL",
    productLine: "Luise",
    structureType: "Semi cantilever",
    description:
      "Architectural semi-cantilever canopies at a signature guest arrival court — premium aesthetics with hurricane-zone engineering.",
    image: PORTAL_IMAGES.products.luise,
    stats: [
      { label: "Parking spaces", value: "96" },
      { label: "Finish", value: "Custom" },
    ],
  },
  {
    slug: "denver-corporate-campus",
    title: "Denver Corporate Campus",
    location: "Denver, CO",
    productLine: "Vetro",
    structureType: "Full cantilever",
    description:
      "EV-ready employee parking with a clean cantilever profile that preserves campus sightlines and snow-load compliance.",
    image: PORTAL_IMAGES.hero,
    stats: [
      { label: "Parking spaces", value: "320" },
      { label: "EV ready", value: "Yes" },
    ],
  },
  {
    slug: "dallas-retail-center",
    title: "Dallas Retail Center",
    location: "Dallas, TX",
    productLine: "Carson",
    structureType: "T-span",
    description:
      "Front-of-house customer parking with integrated solar arrays — delivered on an accelerated schedule for a national retailer.",
    image: PORTAL_IMAGES.installation,
    stats: [
      { label: "Parking spaces", value: "144" },
      { label: "Timeline", value: "12 weeks" },
    ],
  },
  {
    slug: "san-diego-biotech-park",
    title: "San Diego Biotech Park",
    location: "San Diego, CA",
    productLine: "Luise",
    structureType: "Semi cantilever",
    description:
      "Research campus parking with coastal wind ratings and a refined canopy line that matches the park's architectural standards.",
    image: PORTAL_IMAGES.products.luise,
    stats: [
      { label: "Parking spaces", value: "210" },
      { label: "Wind zone", value: "Coastal" },
    ],
  },
] as const;

export const PORTAL_FEATURED_PROJECTS = PORTAL_SHOWCASE_PROJECTS.slice(0, 3);
