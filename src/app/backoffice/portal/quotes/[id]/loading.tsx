import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalQuoteDetailLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalQuoteDetail;
  return (
    <PageLoadingOverlay spinnerId="portal-quote-detail" title={title} detail={detail} />
  );
}
