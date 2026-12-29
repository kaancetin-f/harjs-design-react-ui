export type TableSelectionState = "none" | "some" | "all";

interface ISelectionOptions<T> {
  trackBy?: (item: T) => string;
  isDisabled?: (item: T) => boolean | undefined;
}

/** Görünen satırlara göre tümünü seç kutusunun durumu. Kilitli satırlar değiştirilemediği için sayılmaz. */
export const getTableSelectionState = <T>(
  rows: readonly T[],
  selected: readonly T[],
  { trackBy, isDisabled }: ISelectionOptions<T>,
): TableSelectionState => {
  const selectedKeys = new Set(selected.map((item) => trackBy?.(item)));
  const enabledRows = rows.filter((row) => !isDisabled?.(row));
  const count = enabledRows.filter((row) => selectedKeys.has(trackBy?.(row))).length;

  if (count === 0) return "none";
  return count === enabledRows.length ? "all" : "some";
};
