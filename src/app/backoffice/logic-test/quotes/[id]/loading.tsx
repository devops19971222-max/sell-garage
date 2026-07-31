import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function QuoteDetailLoading() {
  const { title, detail } = BACKOFFICE_LOADING.quoteDetail;
  return (
    <PageLoadingOverlay spinnerId="quote-detail" title={title} detail={detail} />
  );
}
