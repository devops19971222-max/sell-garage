export function getAdminTableBlankRowCount(pageSize: number, visibleCount: number): number {
  if (visibleCount <= 0) return 0;
  return Math.max(0, pageSize - visibleCount);
}

type AdminTableBlankRowsProps = {
  count: number;
  columnCount: number;
};

export function AdminTableBlankRows({ count, columnCount }: AdminTableBlankRowsProps) {
  if (count <= 0 || columnCount <= 0) return null;

  return (
    <>
      {Array.from({ length: count }, (_, rowIndex) => (
        <tr key={`blank-row-${rowIndex}`} className="admin-table-blank-row" aria-hidden="true">
          {Array.from({ length: columnCount }, (_, colIndex) => (
            <td key={colIndex}>&nbsp;</td>
          ))}
        </tr>
      ))}
    </>
  );
}
