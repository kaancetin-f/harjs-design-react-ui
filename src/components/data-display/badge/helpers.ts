export const DEFAULT_OVERFLOW_COUNT = 99;

export function shouldShowBadgeCount(
  count: number | string | undefined,
  showZero = false,
): boolean {
  if (count === undefined || count === null) return false;
  if (typeof count === "string") return count.trim() !== "";
  if (count === 0) return showZero;
  return true;
}

export function formatBadgeCount(
  count: number | string,
  overflowCount = DEFAULT_OVERFLOW_COUNT,
): string {
  if (typeof count === "string") return count;
  if (count > overflowCount) return `${overflowCount}+`;
  return String(count);
}

// "white" rengi için palet rampası yok; yüzey ve metin semantic token'larına düşer.
const WHITE_TOKENS: Record<number, string> = {
  400: "var(--color-background-subtle)",
  500: "var(--color-background-floating)",
  700: "var(--color-text-primary)",
};

export function badgeColorToken(color: string, step: 400 | 500 | 700): string {
  if (color === "white") return WHITE_TOKENS[step];
  return `var(--color-${color}-${step})`;
}
