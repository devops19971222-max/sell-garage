"use client";

import { IconLogOut } from "@/components/admin/admin-icons";
import { Button } from "@/components/ui/button";

export function AdminLogoutButton() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="backoffice-head-bar-action gap-1.5 border border-line/70 bg-surface/50 px-2.5 text-paper-dk hover:border-line-strong hover:bg-surface-raised hover:text-paper sm:px-3"
      onClick={async () => {
        await fetch("/api/backoffice/logout", { method: "POST" });
        window.location.href = "/backoffice/login";
      }}
    >
      <IconLogOut className="h-4 w-4" />
      <span className="hidden sm:inline">Sign out</span>
    </Button>
  );
}
