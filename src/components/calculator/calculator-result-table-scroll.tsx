import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type CalculatorResultTableScrollProps = {
  children: ReactNode;
  className?: string;
};

export function CalculatorResultTableScroll({
  children,
  className,
}: CalculatorResultTableScrollProps) {
  return (
    <div className={cn("calculator-result-table-scroll overflow-x-auto", className)}>
      {children}
    </div>
  );
}
