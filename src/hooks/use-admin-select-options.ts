"use client";

import type { AdminField } from "@/domain/admin-field";
import {
  countFieldOptionUsage,
  getRowFieldValue,
  listAllFieldOptions,
  mergeFieldOptions,
  type AdminSelectOptionsState,
} from "@/lib/admin-options";
import { useCallback, useState } from "react";

type Row = Record<string, string | number | null>;

type UseAdminSelectOptionsParams = {
  rows: Row[];
  apiPath: string;
  idKey?: string;
  getFieldValue?: (fieldKey: string, row: Row) => string;
  prepareUpdatePayload?: (
    payload: Record<string, string | number>,
    draft: Record<string, string>,
  ) => Record<string, string | number>;
};

export function useAdminSelectOptions({
  rows,
  apiPath,
  idKey = "id",
  getFieldValue = getRowFieldValue,
  prepareUpdatePayload,
}: UseAdminSelectOptionsParams) {
  const [extraOptions, setExtraOptions] = useState<AdminSelectOptionsState>({});
  const [hiddenOptions, setHiddenOptions] = useState<AdminSelectOptionsState>({});
  const [managerField, setManagerField] = useState<AdminField | null>(null);
  const [managerLoading, setManagerLoading] = useState(false);
  const [managerError, setManagerError] = useState<string | null>(null);

  const mergeOptions = useCallback(
    (field: AdminField) => mergeFieldOptions(field, rows, extraOptions, hiddenOptions, getFieldValue),
    [rows, extraOptions, hiddenOptions, getFieldValue],
  );

  const listOptions = useCallback(
    (field: AdminField) => listAllFieldOptions(field, rows, extraOptions, getFieldValue),
    [rows, extraOptions, getFieldValue],
  );

  const countUsage = useCallback(
    (fieldKey: string, value: string) => countFieldOptionUsage(fieldKey, value, rows, getFieldValue),
    [rows, getFieldValue],
  );

  const addFieldOption = useCallback((fieldKey: string, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    setExtraOptions((current) => ({
      ...current,
      [fieldKey]: [...new Set([...(current[fieldKey] ?? []), trimmed])],
    }));
    setHiddenOptions((current) => ({
      ...current,
      [fieldKey]: (current[fieldKey] ?? []).filter((option) => option !== trimmed),
    }));
  }, []);

  const removeFieldOption = useCallback(
    (fieldKey: string, value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return { ok: false as const, error: "Invalid option." };

      const usage = countFieldOptionUsage(fieldKey, trimmed, rows, getFieldValue);
      if (usage > 0) {
        return {
          ok: false as const,
          error: `Used by ${usage} row${usage === 1 ? "" : "s"}. Rename or update those rows first.`,
        };
      }

      setExtraOptions((current) => ({
        ...current,
        [fieldKey]: (current[fieldKey] ?? []).filter((option) => option !== trimmed),
      }));
      setHiddenOptions((current) => ({
        ...current,
        [fieldKey]: [...new Set([...(current[fieldKey] ?? []), trimmed])],
      }));

      return { ok: true as const };
    },
    [rows, getFieldValue],
  );

  const restoreFieldOption = useCallback((fieldKey: string, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    setHiddenOptions((current) => ({
      ...current,
      [fieldKey]: (current[fieldKey] ?? []).filter((option) => option !== trimmed),
    }));
  }, []);

  const renameFieldOption = useCallback(
    async (fieldKey: string, oldValue: string, newValue: string) => {
      const from = oldValue.trim();
      const to = newValue.trim();
      if (!from || !to) return { ok: false as const, error: "Both names are required." };
      if (from === to) return { ok: true as const, updated: 0 };

      const affected = rows.filter((row) => getFieldValue(fieldKey, row) === from);
      if (affected.length === 0) {
        setExtraOptions((current) => ({
          ...current,
          [fieldKey]: [...new Set([...(current[fieldKey] ?? []).filter((option) => option !== from), to])],
        }));
        setHiddenOptions((current) => ({
          ...current,
          [fieldKey]: [...new Set([...(current[fieldKey] ?? []), from])],
        }));
        return { ok: true as const, updated: 0 };
      }

      setManagerLoading(true);
      setManagerError(null);

      try {
        for (const row of affected) {
          let payload: Record<string, string | number> = { [fieldKey]: to };
          if (prepareUpdatePayload) {
            const draft = Object.fromEntries(
              Object.entries(row).map(([key, value]) => [key, String(value ?? "")]),
            );
            draft[fieldKey] = to;
            payload = prepareUpdatePayload(payload, draft);
          }

          const response = await fetch(`${apiPath}/${String(row[idKey])}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw new Error(body.error ?? "Failed to rename option across rows");
          }
        }

        setExtraOptions((current) => ({
          ...current,
          [fieldKey]: [...new Set([...(current[fieldKey] ?? []).filter((option) => option !== from), to])],
        }));
        setHiddenOptions((current) => ({
          ...current,
          [fieldKey]: [...new Set([...(current[fieldKey] ?? []), from])],
        }));

        return { ok: true as const, updated: affected.length };
      } catch (renameError) {
        const message =
          renameError instanceof Error ? renameError.message : "Failed to rename option";
        setManagerError(message);
        return { ok: false as const, error: message };
      } finally {
        setManagerLoading(false);
      }
    },
    [rows, apiPath, idKey, getFieldValue, prepareUpdatePayload],
  );

  const openOptionManager = useCallback((field: AdminField) => {
    setManagerError(null);
    setManagerField(field);
  }, []);

  const closeOptionManager = useCallback(() => {
    if (managerLoading) return;
    setManagerField(null);
    setManagerError(null);
  }, [managerLoading]);

  return {
    extraOptions,
    hiddenOptions,
    mergeOptions,
    listOptions,
    countUsage,
    addFieldOption,
    removeFieldOption,
    restoreFieldOption,
    renameFieldOption,
    managerField,
    openOptionManager,
    closeOptionManager,
    managerLoading,
    managerError,
    setManagerError,
  };
}
