import { isPowderCoatingFinish } from "@/constants/building-appearance-fields";
import type { BuildingFormState } from "@/domain/building-form";

const STRUCTURE_RENDER_IMAGES: Record<string, string> = {
  "Full-cantilever": "/images/carport-modern.png",
  "Semi-cantilever": "/images/carport-glass.png",
  "T-span": "/images/carport-steel.png",
};

const PARKING_RENDER_IMAGES = {
  compact: "/images/carport-render.png",
  standard: "/images/carport-hero.png",
} as const;

const COLOR_FILTERS: Record<string, string> = {
  NA: "none",
  White: "brightness(1.08) saturate(0.88)",
  "Charcoal/Dark Gray": "brightness(0.86) saturate(0.72)",
  Black: "brightness(0.72) saturate(0.55)",
  "Quaker Gray/Light Gray": "brightness(0.94) saturate(0.65)",
  Brown: "sepia(0.22) brightness(0.9) saturate(1.15)",
};

export type CarportRenderBadge = {
  label: string;
  tone?: "accent" | "muted";
};

export type CarportRenderView = {
  src: string;
  alt: string;
  filter: string;
  scale: number;
  badges: CarportRenderBadge[];
};

type RenderInput = Pick<
  BuildingFormState,
  "productCode" | "structureType" | "parkingSpaces" | "trim" | "color" | "finish"
>;

function parkingScale(parkingSpaces: number) {
  const clamped = Math.min(500, Math.max(1, parkingSpaces));
  return 0.9 + (clamped / 500) * 0.14;
}

function parkingImage(parkingSpaces: number, structureImage: string) {
  if (parkingSpaces <= 12) return PARKING_RENDER_IMAGES.compact;
  if (parkingSpaces >= 60) return PARKING_RENDER_IMAGES.standard;
  return structureImage;
}

export function resolveCarportRender(building: RenderInput): CarportRenderView {
  const structureImage =
    STRUCTURE_RENDER_IMAGES[building.structureType] ?? STRUCTURE_RENDER_IMAGES["T-span"];
  const src = parkingImage(building.parkingSpaces, structureImage);
  const scale = parkingScale(building.parkingSpaces);

  const badges: CarportRenderBadge[] = [
    { label: `${building.parkingSpaces} spaces`, tone: "accent" },
    { label: building.structureType, tone: "muted" },
  ];

  if (building.trim !== "NA") {
    badges.push({ label: building.trim, tone: "muted" });
  }

  const showColor = isPowderCoatingFinish(building.finish) && building.color && building.color !== "NA";
  if (showColor) {
    badges.push({ label: building.color!, tone: "muted" });
  }

  const filter =
    showColor && building.color ? (COLOR_FILTERS[building.color] ?? "none") : "none";

  return {
    src,
    alt: `${building.productCode} carport render — ${building.structureType}, ${building.parkingSpaces} parking spaces`,
    filter,
    scale,
    badges,
  };
}

export function mapPortalStructureToForm(structureType: string) {
  if (structureType.toLowerCase().includes("full")) return "Full-cantilever";
  if (structureType.toLowerCase().includes("semi")) return "Semi-cantilever";
  return "T-span";
}

export function createPortalBuildingDefaults(
  productName: string,
  structureType: string,
): Partial<BuildingFormState> {
  return {
    productCode: productName,
    structureType: mapPortalStructureToForm(structureType),
  };
}
