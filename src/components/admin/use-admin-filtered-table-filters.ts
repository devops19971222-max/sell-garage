"use client";

import { useCallback, useMemo, useState } from "react";
import { emptyFilters, filterRows } from "@/components/admin/admin-filtered-table-editor-utils";
import type { AdminFilteredTableRow } from "@/components/admin/admin-filtered-table-editor-types";

export function useAdminFilteredTableFilters(
  filterFieldKeys: readonly string[],
  allRows: AdminFilteredTableRow[],
  getFilterValue?: (fieldKey: string, row: AdminFilteredTableRow) => string,
) {
  const [filters, setFilters] = useState<Record<string, string[]>>(() =>
    emptyFilters(filterFieldKeys),
  );

  const rows = useMemo(
    () => filterRows(allRows, filters, filterFieldKeys, getFilterValue),
    [allRows, filters, filterFieldKeys, getFilterValue],
  );

  const activeFilterCount = Object.values(filters).filter((values) => values.length > 0).length;

  const setFilter = useCallback((key: string, values: string[]) => {
    setFilters((current) => ({ ...current, [key]: values }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(emptyFilters(filterFieldKeys));
  }, [filterFieldKeys]);

  return {
    filters,
    rows,
    activeFilterCount,
    setFilter,
    clearAllFilters,
  };
}
