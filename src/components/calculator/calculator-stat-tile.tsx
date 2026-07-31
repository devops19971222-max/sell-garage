export function CalculatorStatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className={`admin-stat-card calculator-stat-tile${accent ? " calculator-stat-tile--accent" : ""}`}>
      <p className="calculator-stat-label">{label}</p>
      <p className="calculator-stat-value">{value}</p>
    </div>
  );
}
