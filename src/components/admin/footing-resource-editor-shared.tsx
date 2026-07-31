"use client";

import { formatWeightDisplay, type AdminField } from "@/components/admin/admin-field-types";
import { FOOTING_VALUE_DRIVER_LABELS } from "@/constants/footing-drivers";
import { useEffect, useState, type ReactNode } from "react";

export function formatFootingResourceCellValue(
  accentKeys: readonly string[],
): (field: AdminField, value: string | number | null) => ReactNode {
  const accentKeySet = new Set(accentKeys);

  function formatCellValue(field: AdminField, value: string | number | null): ReactNode {
    if (value === null || value === "") return "—";

    if (field.key === "hoursPerColumn" && typeof value === "number") {
      return <span className="admin-cell-numeric">{formatWeightDisplay(value)}</span>;
    }

    if (field.key === "valueDriver" && typeof value === "string") {
      const label = FOOTING_VALUE_DRIVER_LABELS[value as keyof typeof FOOTING_VALUE_DRIVER_LABELS];
      return <span className="admin-cell-pill">{label ?? value}</span>;
    }

    if (field.type === "select" || accentKeySet.has(field.key)) {
      return (
        <span className={`admin-cell-pill${accentKeySet.has(field.key) ? " is-accent" : ""}`}>
          {String(value)}
        </span>
      );
    }

    return String(value);
  }

  return formatCellValue;
}

export async function loadMasterStringOptions(
  apiPath: string,
  field: string,
  errorMessage: string,
): Promise<string[]> {
  const response = await fetch(apiPath);
  if (!response.ok) {
    throw new Error(errorMessage);
  }

  const rows = (await response.json()) as Array<Record<string, string | null | undefined>>;
  return [
    ...new Set(rows.map((row) => String(row[field] ?? "").trim()).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b));
}

export function useMasterStringOptions(
  apiPath: string,
  field: string,
  errorMessage: string,
  logLabel: string,
): string[] {
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    loadMasterStringOptions(apiPath, field, errorMessage)
      .then((next) => {
        if (!cancelled) {
          setOptions(next);
        }
      })
      .catch((error) => {
        console.error(`[${logLabel}] Failed to load ${field} options:`, error);
      });

    return () => {
      cancelled = true;
    };
  }, [apiPath, field, errorMessage, logLabel]);

  return options;
}
