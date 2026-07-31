import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export { formatCurrency } from "@/lib/format-currency";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatDimensions(widthMm: number, depthMm: number) {
  return `${(widthMm / 1000).toFixed(1)} × ${(depthMm / 1000).toFixed(1)} m`;
}
