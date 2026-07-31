import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export default function QuotesListLoading() {
  const { title, detail } = BACKOFFICE_LOADING.quotesList;
  return (
    <PageLoadingOverlay spinnerId="quotes-list" title={title} detail={detail} />
  );
}
