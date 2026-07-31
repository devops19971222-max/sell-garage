import { PortalOrderButton } from "@/components/portal/portal-order-button";
import type { QuoteStatus } from "@/domain/quote-status";
import type { PortalDepositState } from "@/lib/portal-deposit-state";

export function PortalQuoteDetailActions({
  quoteId,
  status,
  depositState = "none",
}: {
  quoteId: string;
  status: QuoteStatus;
  depositState?: PortalDepositState;
}) {
  return (
    <div className="portal-quote-detail-actions">
      <div className="portal-quote-detail-actions-bar">
        <PortalOrderButton
          quoteId={quoteId}
          initialStatus={status}
          depositState={depositState}
          layout="bar"
        />
      </div>
    </div>
  );
}
