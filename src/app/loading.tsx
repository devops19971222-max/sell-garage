import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function Loading() {
  const { title, detail } = BACKOFFICE_LOADING.app;
  return <PageLoadingOverlay spinnerId="app" title={title} detail={detail} />;
}
