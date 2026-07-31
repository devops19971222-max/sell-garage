export type ShowcaseProjectStatRow = {
  label: string;
  value: string;
};

export type PortalShowcaseProjectRow = {
  id: string;
  slug: string;
  title: string;
  location: string;
  productLine: string;
  structureType: string;
  description: string;
  imageUrl: string;
  stats: ShowcaseProjectStatRow[];
  featured: boolean;
  published: boolean;
  sortOrder: number;
  updatedAt: string;
  updatedAtLabel: string;
};

export const SHOWCASE_PRODUCT_LINE_OPTIONS = ["Vetro", "Carson", "Luise"] as const;

export const SHOWCASE_STRUCTURE_TYPE_OPTIONS = [
  "Full cantilever",
  "T-span",
  "Semi cantilever",
] as const;
