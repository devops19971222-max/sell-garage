import { PageLoadingOverlay } from "@/components/ui/page-loading-overlay";
import { BACKOFFICE_LOADING } from "@/constants/backoffice-loading-copy";

export type CalculatorPageKey = keyof typeof BACKOFFICE_LOADING.calculator;

export function CalculatorPageLoader({ page }: { page: CalculatorPageKey }) {
  const { title, detail } = BACKOFFICE_LOADING.calculator[page];
  return <PageLoadingOverlay spinnerId={page} title={title} detail={detail} />;
}
