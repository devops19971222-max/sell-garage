export type AdminField = {
  key: string;
  label: string;
  type?: "text" | "number" | "select";
  options?: string[];
  optionLabels?: Record<string, string>;
  /** When false, existing row values are not merged into select/filter options. */
  includeRowOptions?: boolean;
  /** Options hidden from selects and column filters (e.g. section-specific exclusions). */
  excludeOptions?: readonly string[];
  allowAddNew?: boolean;
  required?: boolean;
};
