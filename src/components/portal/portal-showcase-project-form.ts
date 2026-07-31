import {
  SHOWCASE_PRODUCT_LINE_OPTIONS,
  SHOWCASE_STRUCTURE_TYPE_OPTIONS,
  type PortalShowcaseProjectRow,
  type ShowcaseProjectStatRow,
} from "@/components/portal/portal-showcase-project-types";

export type ShowcaseProjectFormValues = {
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
};

export function emptyShowcaseProjectForm(sortOrder = 0): ShowcaseProjectFormValues {
  return {
    slug: "",
    title: "",
    location: "",
    productLine: SHOWCASE_PRODUCT_LINE_OPTIONS[0],
    structureType: SHOWCASE_STRUCTURE_TYPE_OPTIONS[0],
    description: "",
    imageUrl: "/images/portal/portal-hero.png",
    stats: [
      { label: "Parking spaces", value: "" },
      { label: "", value: "" },
    ],
    featured: false,
    published: true,
    sortOrder,
  };
}

export function formFromShowcaseProject(
  project: PortalShowcaseProjectRow,
): ShowcaseProjectFormValues {
  return {
    slug: project.slug,
    title: project.title,
    location: project.location,
    productLine: project.productLine,
    structureType: project.structureType,
    description: project.description,
    imageUrl: project.imageUrl,
    stats:
      project.stats.length > 0
        ? project.stats.map((stat) => ({ ...stat }))
        : [
            { label: "Parking spaces", value: "" },
            { label: "", value: "" },
          ],
    featured: project.featured,
    published: project.published,
    sortOrder: project.sortOrder,
  };
}

export async function uploadShowcaseProjectImage(
  file: File,
  projectId?: string,
): Promise<string> {
  const body = new FormData();
  body.set("image", file);
  if (projectId) body.set("projectId", projectId);

  const response = await fetch("/api/backoffice/portal/showcase-projects/upload", {
    method: "POST",
    body,
  });
  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; imageUrl?: string; error?: string }
    | null;

  if (!response.ok || !payload?.imageUrl) {
    throw new Error(payload?.error || "Could not upload image");
  }

  return payload.imageUrl;
}
