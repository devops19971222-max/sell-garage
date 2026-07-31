import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function AdminCard({
  children,
  className,
  padding = "md",
  variant = "default",
}: {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  variant?: "default" | "glass";
}) {
  const paddingClass = {
    none: "",
    sm: "p-4",
    md: "p-5",
    lg: "p-6",
  }[padding];

  return (
    <div
      className={cn(
        variant === "glass" ? "admin-card-glass accent-top-line" : "admin-card accent-top-line",
        paddingClass,
        className,
      )}
    >
      {children}
    </div>
  );
}
