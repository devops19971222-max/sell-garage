import { NEXTSPAN_STRUCTURES_LOGO_SRC } from "@/constants/brand";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

type PortalHeroBrandProps = {
  className?: string;
  href?: string;
};

export function PortalHeroBrand({ className, href = "/" }: PortalHeroBrandProps) {
  return (
    <Link href={href} className={cn("portal-hero-brand", className)}>
      <Image
        src={NEXTSPAN_STRUCTURES_LOGO_SRC}
        alt="NextSpan Structures"
        width={259}
        height={103}
        className="portal-hero-brand-logo"
        priority
      />
    </Link>
  );
}
