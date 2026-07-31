type CategoryScopedRow = {
  productCode: string;
  structureType: string;
};

export function filterByProductStructure<T extends CategoryScopedRow>(
  rows: T[],
  productCode: string,
  structureType: string,
): T[] {
  const scoped = rows.filter(
    (row) => row.productCode === productCode && row.structureType === structureType,
  );
  if (scoped.length > 0) return scoped;

  return rows.filter((row) => row.productCode === "*" && row.structureType === "*");
}
