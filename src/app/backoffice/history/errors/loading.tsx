import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function UnexpectedErrorsHistoryLoading() {
  const { title, detail } = BACKOFFICE_LOADING.historyErrors;
  return (
    <PageLoadingOverlay spinnerId="history-errors" title={title} detail={detail} />
  );
}
