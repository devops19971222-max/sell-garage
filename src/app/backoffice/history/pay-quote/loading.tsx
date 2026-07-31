import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PayQuoteHistoryLoading() {
  const { title, detail } = BACKOFFICE_LOADING.historyPayQuote;
  return (
    <PageLoadingOverlay
      spinnerId="history-pay-quote"
      title={title}
      detail={detail}
    />
  );
}
