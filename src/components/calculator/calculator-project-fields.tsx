import { CalculatorSectionTitle } from "@/components/calculator/calculator-section-title";
import {
  MATERIAL_PRODUCT_CODES,
  MATERIAL_STRUCTURE_TYPES,
} from "@/constants/material-price-fields";

export type CalculatorProjectForm = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
};

export function CalculatorProjectFields({
  form,
  onChange,
}: {
  form: CalculatorProjectForm;
  onChange: (next: CalculatorProjectForm) => void;
}) {
  return (
    <section className="grid gap-4">
      <CalculatorSectionTitle
        title="Project"
        description="Parking count and carport model drive the BOM quantities."
      />
      <label className="grid gap-1.5">
        <span className="text-sm font-medium text-paper">Number of parking spaces</span>
        <input
          type="number"
          min={1}
          max={500}
          step={1}
          value={form.parkingSpaces}
          onChange={(e) =>
            onChange({ ...form, parkingSpaces: Number(e.target.value) })
          }
          className="admin-input tabular-nums"
          required
        />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-medium text-paper">Model of carport</span>
        <select
          value={form.productCode}
          onChange={(e) => onChange({ ...form, productCode: e.target.value })}
          className="admin-input"
        >
          {MATERIAL_PRODUCT_CODES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-medium text-paper">Type of carport</span>
        <select
          value={form.structureType}
          onChange={(e) => onChange({ ...form, structureType: e.target.value })}
          className="admin-input"
        >
          {MATERIAL_STRUCTURE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
