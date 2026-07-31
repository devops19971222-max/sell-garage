import { cn } from "@/lib/utils";

type PlaceholderImageProps = {
  className?: string;
  variant?: "landscape" | "circle";
  label?: string;
};

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <rect x="4" y="8" width="40" height="32" rx="2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M4 32L16 20L24 28L32 18L44 32"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="18" r="3" fill="currentColor" />
    </svg>
  );
}

export function PlaceholderImage({
  className,
  variant = "landscape",
  label = "Image placeholder",
}: PlaceholderImageProps) {
  return (
    <div
      className={cn(
        "portal-placeholder",
        variant === "circle" && "rounded-full",
        className,
      )}
      role="img"
      aria-label={label}
    >
      <ImageIcon className="h-10 w-10 opacity-60" />
    </div>
  );
}
