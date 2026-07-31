type CalculatorTableVariant =
  | "material"
  | "footings"
  | "equipment-section"
  | "footing-equipment"
  | "equipment-hours"
  | "labor-hours"
  | "labor-role";

const colgroupByVariant: Record<CalculatorTableVariant, Array<string>> = {
  material: ["22%", "10%", "10%", "8%", "14%", "14%", "22%"],
  footings: ["26%", "12%", "12%", "10%", "15%", "25%"],
  "equipment-section": ["34%", "12%", "12%", "18%", "24%"],
  "footing-equipment": ["28%", "10%", "10%", "10%", "14%", "28%"],
  "equipment-hours": ["28%", "22%", "12%", "18%", "20%"],
  "labor-hours": ["40%", "15%", "22%", "23%"],
  "labor-role": ["34%", "22%", "22%", "22%"],
};

export function CalculatorTableColgroup({
  variant = "material",
}: {
  variant?: CalculatorTableVariant;
}) {
  return (
    <colgroup>
      {colgroupByVariant[variant].map((width, index) => (
        <col key={`${variant}-col-${index}`} style={{ width }} />
      ))}
    </colgroup>
  );
}

export const calculatorTableClassName =
  "admin-data-table table-fixed-cols calculator-line-items-table";
