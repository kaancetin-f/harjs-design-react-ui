// Tablo araç çubuğundaki genel arama ve başlıktaki sıralama düğmesi için saf yardımcılar.

export type SortDirection = "asc" | "desc" | null;

/** Hücre değerlerinden herhangi biri aranan metni içeriyorsa true döner (büyük/küçük harf ve Türkçe i duyarsız). */
const MatchesGlobalSearch = (values: unknown[], text: string, locale?: Intl.LocalesArgument): boolean => {
  const needle = text.trim().toLocaleLowerCase(locale as string | undefined);
  if (!needle) return true;

  return values.some((value) => {
    if (value == null || typeof value === "object" || typeof value === "function") return false;
    return String(value).toLocaleLowerCase(locale as string | undefined).includes(needle);
  });
};

/** Başlık düğmesine her basışta sıralama artan → azalan → kapalı olarak döner. */
const NextSortDirection = (current: SortDirection | undefined): SortDirection => {
  if (current === "asc") return "desc";
  if (current === "desc") return null;
  return "asc";
};

/** Aktif sütun araması ve filtre sayısı (araç çubuğundaki rozet). */
const CountActiveSearches = (params: Record<string, unknown> | null | undefined): number => {
  if (!params) return 0;
  return Object.values(params).filter((value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (value && typeof value === "object" && "value" in value) {
      const inner = (value as { value: unknown }).value;
      if (inner && typeof inner === "object") return Object.values(inner).some((v) => v !== "" && v != null);
      return inner !== "" && inner != null;
    }
    return false;
  }).length;
};


/** Sayısal filtre aralığı: tanımsız min/max uygulanmaz, sayıya çevrilemeyen değer elenir. */
const InNumberRange = (value: unknown, range: { min?: number; max?: number }): boolean => {
  const hasMin = typeof range.min === "number" && Number.isFinite(range.min);
  const hasMax = typeof range.max === "number" && Number.isFinite(range.max);
  if (!hasMin && !hasMax) return true;
  if (value == null || value === "") return false;

  const number = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(number)) return false;

  if (hasMin && number < (range.min as number)) return false;
  if (hasMax && number > (range.max as number)) return false;

  return true;
};

export { CountActiveSearches, InNumberRange, MatchesGlobalSearch, NextSortDirection };
