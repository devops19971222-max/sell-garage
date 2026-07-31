import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function PortalProjectsLoading() {
  const { title, detail } = BACKOFFICE_LOADING.portalProjects;
  return (
    <PageLoadingOverlay spinnerId="portal-projects" title={title} detail={detail} />
  );
}
