export type RatingHighlight = "fill" | "single";

const DEFAULT_COUNT = 5;

/** Öğe sayısını en az 1 olan bir tam sayıya çevirir; geçersiz değerde varsayılana döner. */
export const getCount = (count: number = DEFAULT_COUNT): number =>
  Number.isFinite(count) ? Math.max(1, Math.floor(count)) : DEFAULT_COUNT;

export const clampRating = (value: number, count: number): number =>
  Number.isFinite(value) ? Math.min(count, Math.max(0, value)) : 0;

/** Bir öğenin üstünde seçilebilen değerler; yarım puanda öğe iki parçaya bölünür. */
export const getItemValues = (item: number, half: boolean): number[] => (half ? [item - 0.5, item] : [item]);

/** Öğenin dolu kısmı, yüzde olarak. `single` yalnız değerin denk geldiği öğeyi doldurur. */
export const getItemFill = (item: number, value: number, highlight: RatingHighlight): number => {
  if (highlight === "single" && Math.ceil(value) !== item) return 0;
  return Math.round(Math.min(1, Math.max(0, value - (item - 1))) * 100);
};

/** Klavyeyle gidilecek değer; tuş gezinme tuşu değilse `undefined`. Ara değerler (3.7) en yakın adıma oturur. */
export const getNextRating = (
  current: number,
  key: string,
  { count, half, clear, rtl }: { count: number; half: boolean; clear: boolean; rtl: boolean },
): number | undefined => {
  const step = half ? 0.5 : 1;
  const min = clear ? 0 : step;
  const increase = Math.min(count, (Math.floor(current / step) + 1) * step);
  const decrease = Math.max(min, (Math.ceil(current / step) - 1) * step);

  switch (key) {
    case "ArrowRight":
      return rtl ? decrease : increase;
    case "ArrowLeft":
      return rtl ? increase : decrease;
    case "ArrowDown":
      return increase;
    case "ArrowUp":
      return decrease;
    case "Home":
      return step;
    case "End":
      return count;
    default:
      return undefined;
  }
};
