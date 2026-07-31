import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalUsersLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalUsers;
  return (
    <PageLoadingOverlay spinnerId="portal-users" title={title} detail={detail} />
  );
}
