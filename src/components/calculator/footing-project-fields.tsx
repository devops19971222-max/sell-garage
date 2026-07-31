"use client";

import { CalculatorSectionTitle } from "@/components/calculator/calculator-section-title";
import { CalculatorProjectFields, type CalculatorProjectForm } from "@/components/calculator/calculator-project-fields";
import { FOOTING_TYPES } from "@/constants/footing-price-fields";

export type FootingProjectForm = CalculatorProjectForm & {
  footingType: string;
  spreadFootingDepth?: number;
  workingDays?: number;
};

export function FootingProjectFields({
  form,
  onChange,
}: {
  form: FootingProjectForm;
  onChange: (next: FootingProjectForm) => void;
}) {
  return (
    <div className="grid gap-6">
      <CalculatorProjectFields
        form={form}
        onChange={(project) => onChange({ ...form, ...project })}
      />
      <section className="grid gap-4">
        <CalculatorSectionTitle
          title="Footing"
          description="Footing type selects the BOM recipe from the Footings sheet."
        />
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-paper">Footing type</span>
          <select
            value={form.footingType}
            onChange={(e) => onChange({ ...form, footingType: e.target.value })}
            className="admin-input"
          >
            {FOOTING_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </section>
    </div>
  );
}
