import { PortalBrandMark } from "@/components/brand/portal-brand-mark";
import Link from "next/link";

type PortalBrandProps = {
  eyebrow: string;
  title: string;
  href?: string;
};

export function PortalBrand({ eyebrow, title, href = "/" }: PortalBrandProps) {
  const mark = <PortalBrandMark />;

  const text = (
    <div className="hidden sm:block">
      <p className="portal-brand-eyebrow">{eyebrow}</p>
      <p className="portal-brand-title">{title}</p>
    </div>
  );

  if (!href) {
    return (
      <div className="flex shrink-0 items-center gap-3 pr-1">
        {mark}
        {text}
      </div>
    );
  }

  return (
    <Link href={href} className="group flex shrink-0 items-center gap-3 pr-1">
      {mark}
      {text}
    </Link>
  );
}
