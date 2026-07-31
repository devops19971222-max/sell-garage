import { CalculatorPageLoader } from "@/components/calculator/calculator-page-loader";
import dynamic from "next/dynamic";

const ConfiguratorContent = dynamic(
  () =>
    import("@/components/configurator/configurator-content").then((mod) => mod.ConfiguratorContent),
  {
    loading: () => <CalculatorPageLoader page="configurator" />,
  },
);

export default function ConfiguratorPage() {
  return <ConfiguratorContent />;
}
