import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white shadow-sm hover:bg-accent-lt active:bg-accent-dk border border-transparent",
  secondary:
    "bg-surface-raised text-paper border border-line-strong hover:bg-surface-hover hover:border-line",
  ghost: "text-paper-dk border border-transparent hover:bg-surface-hover hover:text-paper",
  danger:
    "bg-transparent text-danger border border-danger/30 hover:bg-danger/10 hover:border-danger/50",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs font-medium rounded-lg",
  md: "px-4 py-2.5 text-sm font-medium rounded-lg",
  icon: "h-7 w-7 shrink-0 rounded-md p-0",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 transition-colors disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
