"use client";

import { cn, getInitials } from "@/lib/utils";
import { useState } from "react";

type PortalAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  imageClassName?: string;
};

export function PortalAvatar({
  name,
  avatarUrl,
  className,
  imageClassName,
}: PortalAvatarProps) {
  const initials = getInitials(name) || "?";
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl) && avatarUrl !== failedUrl;

  return (
    <span className={cn(className)} aria-hidden>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote user uploads (Vercel Blob)
        <img
          src={avatarUrl!}
          alt=""
          className={cn("portal-avatar-image", imageClassName)}
          onError={() => setFailedUrl(avatarUrl!)}
        />
      ) : (
        initials
      )}
    </span>
  );
}
