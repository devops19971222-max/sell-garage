"use client";

import {
  AdminFilteredTableEditor,
  type AdminFilteredTableEditorConfig,
} from "@/components/admin/admin-filtered-table-editor";
import {
  formatWeightDisplay,
  type AdminField,
} from "@/components/admin/admin-field-types";
import {
  EQUIPMENT_DRIVER_LABELS,
  equipmentDriverKeyForInputField,
  equipmentInputFieldForDriverKey,
} from "@/constants/equipment-timing-drivers";
import { equipmentTimingEstimateFields, nextEquipmentTimingSortOrder } from "@/constants/equipment-timing-estimate-fields";
import { useEffect, useMemo, useState, type ReactNode } from "react";

function formatInputFieldValue(value: string | number | null): ReactNode {
  if (value === null || value === "") return "—";
  const driverKey = equipmentDriverKeyForInputField(String(value));
  const label = EQUIPMENT_DRIVER_LABELS[driverKey as keyof typeof EQUIPMENT_DRIVER_LABELS] ?? driverKey;
  return <span className="admin-cell-pill">{label}</span>;
}

function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
  if (field.key === "inputField") {
    return formatInputFieldValue(value);
  }

  if (field.key === "hoursPerUnit" && typeof value === "number") {
    return <span className="admin-cell-numeric">{formatWeightDisplay(value)}</span>;
  }

  const accentKeys = new Set(["productCode", "structureType", "equipmentProduct"]);
  if (field.type === "select" || accentKeys.has(field.key)) {
    return (
      <span className={`admin-cell-pill${accentKeys.has(field.key) ? " is-accent" : ""}`}>
        {String(value ?? "—")}
      </span>
    );
  }

  if (value === null || value === "") return "—";
  return String(value);
}

function normalizeInputFieldPayload(
  payload: Record<string, string | number>,
): Record<string, string | number> {
  const driverKey = String(payload.inputField ?? "");
  return {
    ...payload,
    inputField: equipmentInputFieldForDriverKey(driverKey),
  };
}

function buildFields(equipmentProductOptions: string[]): AdminField[] {
  return equipmentTimingEstimateFields.map((field) =>
    field.key === "equipmentProduct" ? { ...field, options: equipmentProductOptions } : field,
  );
}

function buildConfig(equipmentProductOptions: string[]): AdminFilteredTableEditorConfig {
  return {
    apiPath: "/api/backoffice/master/equipment-timing-estimates",
    fields: buildFields(equipmentProductOptions),
    filterFieldKeys: ["productCode", "structureType", "itemKey", "equipmentProduct", "inputField"],
    accentPillKeys: ["productCode", "structureType"],
    formatCellValue,
    prepareFormDraft: (_row, draft) => ({
      ...draft,
      inputField: equipmentDriverKeyForInputField(String(draft.inputField ?? "")),
    }),
    getFilterValue: (fieldKey, row) => {
      if (fieldKey !== "inputField") {
        return String(row[fieldKey] ?? "");
      }
      return equipmentDriverKeyForInputField(String(row.inputField ?? ""));
    },
    prepareCreatePayload: (payload, _draft, allRows) => {
      const normalized = normalizeInputFieldPayload(payload);
      return {
        ...normalized,
        sortOrder: nextEquipmentTimingSortOrder(
          allRows,
          String(normalized.productCode),
          String(normalized.structureType),
        ),
      };
    },
    prepareUpdatePayload: (payload) => normalizeInputFieldPayload(payload),
    toolbar: {
      icon: "⏱",
      heading: "Timing estimates",
      loadingTitle: "Loading timing estimates",
      loadingDetail: "Reading equipment hours per component from timing estimates…",
      addButtonLabel: "Add estimate",
      emptyMessage: "No timing estimates in the database.",
      filteredEmptyMessage: "No timing estimates match the current column filters.",
    },
  };
}

async function loadEquipmentProductOptions(): Promise<string[]> {
  const response = await fetch("/api/backoffice/master/equipment-products");
  if (!response.ok) {
    throw new Error("Failed to load equipment rates");
  }

  const rows = (await response.json()) as Array<{ product?: string | null }>;
  return [...new Set(rows.map((row) => String(row.product ?? "").trim()).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  );
}

export function EquipmentTimingEstimatesEditor() {
  const [equipmentProductOptions, setEquipmentProductOptions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    loadEquipmentProductOptions()
      .then((options) => {
        if (!cancelled) {
          setEquipmentProductOptions(options);
        }
      })
      .catch((error) => {
        // Existing timing-estimate rows still surface their equipment via mergeOptions.
        console.error(
          "[equipment-timing-estimates] Failed to load equipment product options:",
          error,
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const config = useMemo(
    () => buildConfig(equipmentProductOptions),
    [equipmentProductOptions],
  );

  return <AdminFilteredTableEditor config={config} />;
}
