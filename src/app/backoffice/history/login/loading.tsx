import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function LoginHistoryLoading() {
  const { title, detail } = BACKOFFICE_LOADING.historyLogin;
  return (
    <PageLoadingOverlay spinnerId="history-login" title={title} detail={detail} />
  );
}
