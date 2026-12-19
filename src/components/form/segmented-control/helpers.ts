/** Ok tuşlarıyla bir sonraki seçilebilir seçeneğin sırasını bulur; disabled olanları atlar. */
export const nextEnabledIndex = (
  current: number,
  disabled: boolean[],
  key: string,
): number => {
  const length = disabled.length;
  if (length === 0) return -1;

  const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;

  if (key === "Home" || key === "End") {
    const order = disabled.map((_, i) => (key === "Home" ? i : length - 1 - i));
    return order.find((i) => !disabled[i]) ?? current;
  }

  if (step === 0) return current;

  for (let n = 1; n <= length; n++) {
    const i = (((current + step * n) % length) + length) % length;
    if (!disabled[i]) return i;
  }

  return current;
};

/**
 * Seçili yüzeyin konumu. Caner: iz 4px iç boşluklu, seçenekler arası 2px; yüzey eşit
 * genişlikte seçeneklerden birinin üstüne oturur.
 */
export const indicatorPosition = (index: number, count: number): { left: string; width: string } => {
  const safe = Math.max(1, count);
  const gaps = `(var(--space-4) * 2 + var(--space-2) * ${safe - 1})`;

  return {
    width: `calc((100% - ${gaps}) / ${safe})`,
    left: `calc(var(--space-4) + ((100% - ${gaps}) / ${safe} + var(--space-2)) * ${Math.max(0, index)})`,
  };
};
