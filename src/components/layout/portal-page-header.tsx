import type { ReactNode } from "react";

export function PortalPageHeader({
  eyebrow,
  title,
  description,
  icon,
  badge,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: string;
  badge?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="portal-page-header">
      <div className="portal-page-header-copy">
        {eyebrow ? <p className="portal-page-eyebrow">{eyebrow}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          {icon ? (
            <span className="portal-page-icon" aria-hidden>
              {icon}
            </span>
          ) : null}
          <h1 className="portal-page-title">{title}</h1>
          {badge}
        </div>
        {description ? <p className="portal-page-description">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
