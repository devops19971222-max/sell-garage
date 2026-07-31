import { CalculatorPageLoader } from "@/components/calculator/calculator-page-loader";
import dynamic from "next/dynamic";

const EquipmentCalculator = dynamic(
  () => import("@/components/equipment/equipment-calculator").then((mod) => mod.EquipmentCalculator),
  {
    loading: () => <CalculatorPageLoader page="equipment" />,
  },
);

export default function EquipmentCalculatorPage() {
  return <EquipmentCalculator />;
}
