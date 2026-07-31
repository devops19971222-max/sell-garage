import { NEXTSPAN_STRUCTURES_LOGO_SRC } from "@/constants/brand";
import { cn } from "@/lib/utils";
import Image from "next/image";

type PortalLoadingLogoProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const HEIGHTS = {
  sm: 28,
  md: 52,
  lg: 72,
} as const;

const LOGO_ASPECT_RATIO = 259 / 103;

export function PortalLoadingLogo({ size = "md", className }: PortalLoadingLogoProps) {
  const height = HEIGHTS[size];
  const width = Math.round(height * LOGO_ASPECT_RATIO);

  return (
    <Image
      src={NEXTSPAN_STRUCTURES_LOGO_SRC}
      alt="NextSpan Structures"
      width={width}
      height={height}
      className={cn("h-auto max-w-full object-contain", className)}
      style={{ height, width: "auto" }}
      priority={size === "lg"}
    />
  );
}
