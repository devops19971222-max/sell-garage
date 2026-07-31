import type { ReactNode } from "react";

export function AdminPageHeader({
  description,
  action,
}: {
  title?: string;
  description?: string;
  badge?: ReactNode;
  action?: ReactNode;
  eyebrow?: string;
}) {
  if (!description && !action) return null;

  return (
    <header className="admin-page-intro">
      {description ? <p className="admin-page-description">{description}</p> : null}
      {action ? <div className="admin-page-intro-action">{action}</div> : null}
    </header>
  );
}
