import { NEXTSPAN_STRUCTURES_LOGO_SRC } from "@/constants/brand";
import { cn } from "@/lib/utils";
import Image from "next/image";

type PortalBrandMarkProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

const HEIGHTS = {
  sm: 28,
  md: 36,
  lg: 52,
} as const;

const LOGO_ASPECT_RATIO = 259 / 103;

export function PortalBrandMark({ size = "md", className }: PortalBrandMarkProps) {
  const height = HEIGHTS[size];
  const width = Math.round(height * LOGO_ASPECT_RATIO);

  return (
    <Image
      src={NEXTSPAN_STRUCTURES_LOGO_SRC}
      alt="NextSpan Structures"
      width={width}
      height={height}
      className={cn(
        "h-auto max-w-full shrink-0 object-contain transition duration-200 group-hover:scale-[1.02]",
        className,
      )}
      style={{ height, width: "auto" }}
      priority={size === "lg"}
    />
  );
}
