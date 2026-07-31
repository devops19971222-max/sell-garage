import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";

type DerivedQuantities = {
  parkingSpaces: number;
  totalColumns: number;
  totalBeams: number;
  totalPurlins: number;
  totalSPurlins: number;
  totalBoltingPlates: number;
};

export function DerivedQuantitiesTiles({ derived }: { derived: DerivedQuantities }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <CalculatorStatTile label="Parking spaces" value={derived.parkingSpaces} accent />
      <CalculatorStatTile label="Total columns" value={derived.totalColumns} />
      <CalculatorStatTile label="Total beams" value={derived.totalBeams} />
      <CalculatorStatTile label="Total purlins" value={derived.totalPurlins} />
      <CalculatorStatTile label="Total S purlins" value={derived.totalSPurlins} />
      <CalculatorStatTile label="Bolting plates" value={derived.totalBoltingPlates} />
    </div>
  );
}
