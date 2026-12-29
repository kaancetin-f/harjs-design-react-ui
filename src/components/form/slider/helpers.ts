export type SliderCollision = "none" | "push" | "swap";
export type SliderOrigin = "start" | "center" | "end";

export interface SliderScale {
  min: number;
  max: number;
  step: number;
}

export interface SliderMove extends SliderScale {
  /** Tutamaklar arasında kalması gereken en az fark (değer cinsinden). */
  gap: number;
  collision: SliderCollision;
}

const LARGE_STEP_MULTIPLIER = 10;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const countDecimals = (value: number): number => {
  const [mantissa, exponent = "0"] = String(value).toLowerCase().split("e");
  return Math.max(0, (mantissa.split(".")[1]?.length ?? 0) - Number(exponent));
};

/** 0.1 + 0.2 gibi toplamların kayan nokta artığını adımın hassasiyetine yuvarlar. */
const round = (value: number, { min, step }: SliderScale): number =>
  Number(value.toFixed(Math.min(100, Math.max(countDecimals(min), countDecimals(step)))));

/** Geçersiz ölçek (step ≤ 0, max < min) bileşeni kilitlemesin diye güvenli değerlere çekilir. */
export const resolveScale = (min = 0, max = 100, step = 1): SliderScale => ({
  min,
  max: Math.max(min, max),
  step: step > 0 ? step : 1,
});

/** `max` adıma denk gelmiyorsa ulaşılabilen son değer; native range input ile aynı davranış. */
export const getLastStep = (scale: SliderScale): number => {
  const count = Math.floor(round((scale.max - scale.min) / scale.step, { ...scale, min: 0, step: 1e-9 }));
  return round(scale.min + count * scale.step, scale);
};

export const snap = (value: number, scale: SliderScale): number =>
  clamp(
    round(scale.min + Math.round((value - scale.min) / scale.step) * scale.step, scale),
    scale.min,
    getLastStep(scale),
  );

/** Dışarıdan gelen değerleri aralığa çeker ve küçükten büyüğe sıralar. */
export const normalizeValues = (values: number[], { min, max }: SliderScale): number[] =>
  values.map((value) => clamp(Number.isFinite(value) ? value : min, min, max)).sort((a, b) => a - b);

export const toPercent = (value: number, { min, max }: SliderScale): number =>
  max === min ? 0 : ((clamp(value, min, max) - min) / (max - min)) * 100;

export const fromPercent = (percent: number, { min, max }: SliderScale): number => min + (percent / 100) * (max - min);

/** Rayın dolu kısmı, yüzde olarak. */
export const getRange = (
  values: number[],
  origin: SliderOrigin,
  scale: SliderScale,
): { start: number; end: number } => {
  const percents = values.map((value) => toPercent(value, scale));
  if (percents.length !== 1) return { start: percents[0] ?? 0, end: percents[percents.length - 1] ?? 0 };

  const base = { start: 0, center: 50, end: 100 }[origin];
  return { start: Math.min(base, percents[0]), end: Math.max(base, percents[0]) };
};

/**
 * Üst üste binen tutamaklardan hedef yönünde ilerleyebilecek olanı seçer; aksi halde ikisi de
 * sınıra dayandığında kilitlenirlerdi.
 */
export const pickStacked = (values: number[], index: number, target: number): number => {
  if (target > values[index]) return values.lastIndexOf(values[index]);
  if (target < values[index]) return values.indexOf(values[index]);
  return index;
};

/** Hedefe en yakın tutamak. */
export const findThumb = (values: number[], target: number): number => {
  const nearest = values.reduce(
    (best, value, index) => (Math.abs(value - target) < Math.abs(values[best] - target) ? index : best),
    0,
  );
  return pickStacked(values, nearest, target);
};

/** Tutamağı hedefe taşır. `swap` sırasında tutamağın sırası değişebildiği için yeni sırası da döner. */
export const moveThumb = (
  values: number[],
  index: number,
  target: number,
  { gap, collision, ...scale }: SliderMove,
): { values: number[]; index: number } => {
  const last = getLastStep(scale);
  const value = snap(target, scale);

  if (collision === "push") {
    const low = scale.min + index * gap;
    const high = last - (values.length - 1 - index) * gap;
    if (low > high) return { values, index };

    const next = [...values];
    next[index] = round(clamp(value, low, high), scale);
    for (let i = index + 1; i < next.length; i++) next[i] = round(Math.max(next[i], next[i - 1] + gap), scale);
    for (let i = index - 1; i >= 0; i--) next[i] = round(Math.min(next[i], next[i + 1] - gap), scale);
    return { values: next, index };
  }

  // Tutamağın girebileceği boşluklar: `none` yalnız kendi yerini, `swap` diğer tutamakların aralarını da dener
  const others = values.filter((_, i) => i !== index);
  let best: { value: number; index: number; distance: number } | undefined;

  for (const slot of collision === "swap" ? values.map((_, i) => i) : [index]) {
    const low = slot > 0 ? others[slot - 1] + gap : scale.min;
    const high = slot < others.length ? others[slot] - gap : last;
    if (low > high) continue;

    const candidate = round(clamp(value, low, high), scale);
    const distance = Math.abs(candidate - value);
    if (!best || distance < best.distance || (distance === best.distance && slot === index))
      best = { value: candidate, index: slot, distance };
  }

  if (!best) return { values, index };
  return { values: [...others.slice(0, best.index), best.value, ...others.slice(best.index)], index: best.index };
};

/** Klavyenin götürdüğü değer; slider'ı ilgilendirmeyen tuşlarda `undefined`. */
export const getKeyTarget = (
  key: string,
  shift: boolean,
  value: number,
  scale: SliderScale,
  options: { largeStep?: number; rtl?: boolean } = {},
): number | undefined => {
  const large = options.largeStep ?? scale.step * LARGE_STEP_MULTIPLIER;
  const step = shift ? large : scale.step;
  const horizontal = options.rtl ? -step : step;

  switch (key) {
    case "ArrowRight":
      return value + horizontal;
    case "ArrowLeft":
      return value - horizontal;
    case "ArrowUp":
      return value + step;
    case "ArrowDown":
      return value - step;
    case "PageUp":
      return value + large;
    case "PageDown":
      return value - large;
    case "Home":
      return scale.min;
    case "End":
      return scale.max;
    default:
      return undefined;
  }
};
