import { CalculatorPageLoader } from "@/components/calculator/calculator-page-loader";
import dynamic from "next/dynamic";

const LaborCalculator = dynamic(
  () => import("@/components/labor/labor-calculator").then((mod) => mod.LaborCalculator),
  {
    loading: () => <CalculatorPageLoader page="labor" />,
  },
);

export default function LaborCalculatorPage() {
  return <LaborCalculator />;
}
