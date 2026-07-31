import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalPaymentsLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalPayments;
  return (
    <PageLoadingOverlay spinnerId="portal-payments" title={title} detail={detail} />
  );
}
