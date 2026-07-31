import { cn } from "@/lib/utils";
import Image, { type ImageProps } from "next/image";

type PortalImageProps = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  sizes?: string;
  aspect?: "video" | "square" | "portrait" | "auto";
} & Pick<ImageProps, "width" | "height">;

export function PortalImage({
  src,
  alt,
  className,
  priority = false,
  fill,
  sizes,
  aspect = "auto",
  width,
  height,
}: PortalImageProps) {
  const aspectClass =
    aspect === "video"
      ? "aspect-video"
      : aspect === "square"
        ? "aspect-square"
        : aspect === "portrait"
          ? "aspect-[3/4]"
          : "";

  if (fill) {
    return (
      <div className={cn("portal-image-frame relative overflow-hidden", aspectClass, className)}>
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      </div>
    );
  }

  return (
    <div className={cn("portal-image-frame overflow-hidden", aspectClass, className)}>
      <Image
        src={src}
        alt={alt}
        width={width ?? 800}
        height={height ?? 600}
        priority={priority}
        sizes={sizes}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
