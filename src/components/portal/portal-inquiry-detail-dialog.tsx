"use client";

import { Button } from "@/components/ui/button";
import { InquiryLiveChat } from "@/components/portal/inquiry-live-chat";
import type { PortalInquiryRow } from "@/components/portal/portal-inquiry-types";
import {
  getPortalInquiryStatus,
  portalInquiryStatusBadgeClass,
  portalInquiryStatusLabel,
} from "@/components/portal/portal-inquiry-types";
import { useEffect } from "react";

type PortalInquiryDetailDialogProps = {
  inquiry: PortalInquiryRow | null;
  busy?: boolean;
  onClose: () => void;
  onAdminChatMessageSent?: (message: { body: string; createdAt: string }) => void;
};

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="portal-inquiry-detail-field">
      <dt className="portal-inquiry-detail-label">{label}</dt>
      <dd className="portal-inquiry-detail-value">{children}</dd>
    </div>
  );
}

export function PortalInquiryDetailDialog({
  inquiry,
  busy = false,
  onClose,
  onAdminChatMessageSent,
}: PortalInquiryDetailDialogProps) {
  useEffect(() => {
    if (!inquiry) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || busy) return;
      onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [inquiry, busy, onClose]);

  if (!inquiry) return null;

  const status = getPortalInquiryStatus(inquiry);

  return (
    <div className="portal-inquiry-detail-root">
      <button
        type="button"
        aria-label="Close dialog"
        className="portal-inquiry-detail-backdrop"
        onClick={() => {
          if (busy) return;
          onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-detail-title"
        className="admin-card portal-inquiry-detail-dialog"
      >
        <div className="portal-inquiry-detail-header">
          <div className="portal-inquiry-detail-header-main">
            <div className="portal-inquiry-detail-header-copy">
              <p className="portal-inquiry-detail-eyebrow">Inquiry</p>
              <h2 id="inquiry-detail-title" className="portal-inquiry-detail-title">
                {inquiry.subject}
              </h2>
              <p className="portal-inquiry-detail-meta">{inquiry.createdAtLabel}</p>
            </div>
            <span className={`${portalInquiryStatusBadgeClass(status)} shrink-0`}>
              {portalInquiryStatusLabel(status)}
            </span>
          </div>
        </div>

        <div className="portal-inquiry-detail-body">
          <dl className="portal-inquiry-detail-grid">
            <DetailField label="Name">{inquiry.name}</DetailField>
            <DetailField label="Company">{inquiry.company || "—"}</DetailField>
            <DetailField label="Email">
              <a href={`mailto:${inquiry.email}`} className="admin-action-link is-edit">
                {inquiry.email}
              </a>
            </DetailField>
            <DetailField label="Phone">
              {inquiry.phone ? (
                <a href={`tel:${inquiry.phone}`} className="admin-action-link is-edit">
                  {inquiry.phone}
                </a>
              ) : (
                "—"
              )}
            </DetailField>
          </dl>

          <div className="portal-inquiry-detail-chat">
            <InquiryLiveChat
              inquiryId={inquiry.id}
              viewerRole="ADMIN"
              messagesUrl={`/api/backoffice/inquiries/${inquiry.id}/messages`}
              streamUrl={`/api/backoffice/inquiries/${inquiry.id}/stream`}
              emptyHint="Conversation will appear here once messages are exchanged."
              onMessageSent={(message) => {
                if (message.senderRole !== "ADMIN") return;
                onAdminChatMessageSent?.({
                  body: message.body,
                  createdAt: message.createdAt,
                });
              }}
            />
          </div>
        </div>

        <div className="portal-inquiry-detail-footer">
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
