import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function AdminLoading() {
  const { title, detail } = BACKOFFICE_LOADING.master;
  return <PageLoadingOverlay spinnerId="admin" title={title} detail={detail} />;
}
