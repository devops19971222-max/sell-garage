import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

type AdminTableScrollProps = {
  children: ReactNode;
  pageSize: number;
  className?: string;
};

export function AdminTableScroll({ children, pageSize, className }: AdminTableScrollProps) {
  return (
    <div
      className={cn("admin-table-scroll overflow-x-auto", className)}
      style={{ "--table-page-rows": pageSize } as CSSProperties}
    >
      {children}
    </div>
  );
}
