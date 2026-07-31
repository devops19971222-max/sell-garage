import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalInquiriesLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalInquiries;
  return (
    <PageLoadingOverlay spinnerId="portal-inquiries" title={title} detail={detail} />
  );
}
