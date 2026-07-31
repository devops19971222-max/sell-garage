"use client";

import { PortalQuoteEditModal, type PortalQuoteEditSection } from "@/components/portal/portal-quote-edit-modal";
import { displayValue, formatQuoteTelephone } from "@/lib/quote-display";
import {
  quoteToPortalFormData,
  type PortalQuoteContactSnapshot,
} from "@/lib/portal-quote-form";
import { useMemo, useState } from "react";

function EditIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="portal-value-card-edit-btn-icon" aria-hidden>
      <path
        d="M12.3 3.7a1.8 1.8 0 0 1 2.5 2.5l-8.2 8.2-3.4.9.9-3.4 8.2-8.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10.8 5.2 14.8 9.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PortalQuoteCardHeader({
  title,
  onEdit,
}: {
  title: string;
  onEdit?: () => void;
}) {
  return (
    <div className="portal-value-card-header">
      <h2 className="portal-value-card-title">{title}</h2>
      {onEdit ? (
        <button type="button" className="portal-value-card-edit-btn" onClick={onEdit}>
          <EditIcon />
          Edit
        </button>
      ) : null}
    </div>
  );
}

export function PortalQuoteInfoCards({
  quote,
  editable = true,
}: {
  quote: PortalQuoteContactSnapshot;
  /** False after the contract is signed (quote SIGNED or ACCEPTED). */
  editable?: boolean;
}) {
  const [activeSection, setActiveSection] = useState<PortalQuoteEditSection | null>(null);
  const formDefaults = useMemo(() => quoteToPortalFormData(quote), [quote]);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="portal-value-card">
          <PortalQuoteCardHeader
            title="Site address"
            onEdit={editable ? () => setActiveSection("site") : undefined}
          />
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="portal-project-card-label">Project name</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.projectName)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Street</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.streetName)}</dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Exterior number</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.exteriorNumber)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">City</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.city)}</dd>
            </div>
            <div>
              <dt className="portal-project-card-label">State</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.state)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="portal-project-card-label">ZIP code</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.zipCode)}</dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Reference</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.deliveryReference)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Other</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.deliveryOther)}</dd>
            </div>
          </dl>
        </div>

        <div className="portal-value-card">
          <PortalQuoteCardHeader
            title="Contact"
            onEdit={editable ? () => setActiveSection("contact") : undefined}
          />
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="portal-project-card-label">Contact Name</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.customerName)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Company</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.customerCompany)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="portal-project-card-label">Address</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.customerAddress)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">City</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.customerCity)}</dd>
            </div>
            <div>
              <dt className="portal-project-card-label">State</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.customerState)}</dd>
            </div>
            <div>
              <dt className="portal-project-card-label">ZIP code</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.customerZipCode)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Interior number</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(quote.customerInteriorNumber)}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Telephone</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">
                {displayValue(formatQuoteTelephone(quote.telephone))}
              </dd>
            </div>
            <div>
              <dt className="portal-project-card-label">Email</dt>
              <dd className="mt-1 text-sm text-[var(--portal-text)]">{displayValue(quote.email)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {editable && activeSection ? (
        <PortalQuoteEditModal
          key={`${quote.id}-${activeSection}`}
          open
          section={activeSection}
          quoteId={quote.id}
          defaults={formDefaults}
          onClose={() => setActiveSection(null)}
        />
      ) : null}
    </>
  );
}
