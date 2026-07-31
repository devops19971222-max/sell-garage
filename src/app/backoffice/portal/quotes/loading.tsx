import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalQuotesLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalQuotes;
  return (
    <PageLoadingOverlay spinnerId="portal-quotes" title={title} detail={detail} />
  );
}
