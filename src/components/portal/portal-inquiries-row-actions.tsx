"use client";

import { IconEye } from "@/components/admin/admin-icons";
import type { PortalInquiryMessageListRow } from "@/components/portal/portal-inquiry-types";

type PortalInquiriesRowActionsProps = {
  row: PortalInquiryMessageListRow;
  onView: (row: PortalInquiryMessageListRow) => void;
  disabled?: boolean;
};

export function PortalInquiriesRowActions({
  row,
  onView,
  disabled = false,
}: PortalInquiriesRowActionsProps) {
  return (
    <div className="admin-action-group">
      <button
        type="button"
        title="View conversation"
        aria-label="View conversation"
        disabled={disabled}
        onClick={() => onView(row)}
        className="admin-action-link is-edit inline-flex items-center justify-center"
      >
        <IconEye className="h-4 w-4" />
      </button>
    </div>
  );
}
