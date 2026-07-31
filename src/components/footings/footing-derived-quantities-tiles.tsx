import { CalculatorStatTile } from "@/components/calculator/calculator-stat-tile";

export type FootingDerivedQuantities = {
  parkingSpaces: number;
  totalColumns: number;
  anchorBolts: number;
  footingPlates: number;
  helixColumns: number;
};

function formatCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function FootingDerivedQuantitiesTiles({
  derived,
}: {
  derived: FootingDerivedQuantities;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <CalculatorStatTile label="Parking spaces" value={derived.parkingSpaces} accent />
      <CalculatorStatTile label="Total columns" value={derived.totalColumns} />
      <CalculatorStatTile label="Anchor bolts" value={formatCount(derived.anchorBolts)} />
      <CalculatorStatTile label="Footing plates" value={formatCount(derived.footingPlates)} />
      <CalculatorStatTile label="Helix columns" value={formatCount(derived.helixColumns)} />
    </div>
  );
}
