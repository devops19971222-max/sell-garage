import { CalculatorPageLoader } from "@/components/calculator/calculator-page-loader";
import dynamic from "next/dynamic";

const MaterialCalculator = dynamic(
  () => import("@/components/material/material-calculator").then((mod) => mod.MaterialCalculator),
  {
    loading: () => <CalculatorPageLoader page="material" />,
  },
);

export default function MaterialCalculatorPage() {
  return <MaterialCalculator />;
}
