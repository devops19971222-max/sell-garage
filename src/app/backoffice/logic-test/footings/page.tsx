import { CalculatorPageLoader } from "@/components/calculator/calculator-page-loader";
import dynamic from "next/dynamic";

const FootingCalculator = dynamic(
  () => import("@/components/footings/footing-calculator").then((mod) => mod.FootingCalculator),
  {
    loading: () => <CalculatorPageLoader page="footings" />,
  },
);

export default function FootingsCalculatorPage() {
  return <FootingCalculator />;
}
