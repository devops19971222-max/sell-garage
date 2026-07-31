import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function QuotePreviewLoading() {
  const { title, detail } = BACKOFFICE_LOADING.quotePreview;
  return (
    <PageLoadingOverlay spinnerId="quote-preview" title={title} detail={detail} />
  );
}
