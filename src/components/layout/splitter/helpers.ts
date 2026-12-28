/** Sayı ve `%` kullanılabilir alanın yüzdesidir; diğer birimler alan değişse de ölçüsünü korur. */
export type SplitterSize = number | `${number}${"%" | "px" | "rem" | "vw" | "vh"}`;

/** Ölçülen değerler; yüzde dışındaki birimleri çevirmek için gerekir. */
export interface SplitterMetrics {
  /** Tutamaklar çıkarıldıktan sonra panellere kalan uzunluk (px). */
  available: number;
  rem: number;
  vw: number;
  vh: number;
}

export interface SplitterConstraints {
  minSize?: SplitterSize;
  maxSize?: SplitterSize;
  collapsible?: boolean;
  collapsedSize?: SplitterSize;
  resizable?: boolean;
}

/** Bütün ölçüler yüzdedir. */
export interface SplitterPanelState {
  size: number;
  min: number;
  max: number;
  collapsedSize: number;
  collapsible: boolean;
  collapsed: boolean;
  /** Sürükleme ve klavye bu panelin ölçüsünü değiştiremez. */
  locked: boolean;
}

const EPSILON = 0.005;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const round = (value: number) => Math.round(value * 100) / 100;

export const isSameSize = (a: number, b: number) => Math.abs(a - b) < EPSILON;

export const isAbsolute = (size: SplitterSize | undefined) => typeof size === "string" && !size.endsWith("%");

/** Yüzde dışındaki birimler ölçüm yapılmadan çevrilemez; o durumda `undefined` döner. */
export const toPercent = (size: SplitterSize | undefined, metrics?: SplitterMetrics): number | undefined => {
  if (size === undefined) return undefined;

  const value = typeof size === "number" ? size : parseFloat(size);
  if (Number.isNaN(value)) return undefined;
  if (typeof size === "number" || size.endsWith("%")) return value;
  if (!metrics || metrics.available <= 0) return undefined;

  const unit = size.endsWith("rem")
    ? metrics.rem
    : size.endsWith("vw")
      ? metrics.vw / 100
      : size.endsWith("vh")
        ? metrics.vh / 100
        : 1;
  return ((value * unit) / metrics.available) * 100;
};

/** Yüzdeyi dışarı verilen değere çevirir; `absolute` paneller piksel olarak yazılır. */
export const toSize = (percent: number, absolute: boolean, metrics?: SplitterMetrics): SplitterSize =>
  absolute && metrics ? `${round((percent * metrics.available) / 100)}px` : round(percent);

export const isCollapsedAt = (panel: SplitterPanelState, size: number) =>
  panel.collapsible && size <= panel.collapsedSize + EPSILON;

/** Toplamı 100'e tamamlar: farkı önce esnek paneller, yetmezse hepsi sınırları içinde paylaşır. */
const fillPanels = (panels: SplitterPanelState[], flexible: boolean[]) => {
  const next = panels.map((panel) => ({ ...panel }));

  [next.filter((_, index) => flexible[index]), next].forEach((group) => {
    // Sınırına dayanan panel payını diğerlerine bırakır; bu yüzden panel sayısı kadar tur gerekebilir
    for (let pass = 0; pass <= group.length; pass++) {
      const diff = 100 - sum(next.map((panel) => panel.size));
      const open = group.filter(
        (panel) => !panel.collapsed && (diff > 0 ? panel.size < panel.max : panel.size > panel.min),
      );
      if (Math.abs(diff) < 1e-9 || open.length === 0) return;

      const total = sum(open.map((panel) => panel.size));
      open.forEach((panel) => {
        const share = total > 0 ? panel.size / total : 1 / open.length;
        panel.size = clamp(panel.size + diff * share, panel.min, panel.max);
      });
    }
  });

  return next;
};

/** Verilen ölçüleri sınırlara uyan ve toplamı 100 olan yüzdelere çevirir. Ölçüsüz paneller kalan alanı paylaşır. */
export const resolvePanels = (
  constraints: SplitterConstraints[],
  sizes: (SplitterSize | undefined)[],
  metrics?: SplitterMetrics,
): SplitterPanelState[] => {
  const percents = constraints.map((_, index) => toPercent(sizes[index], metrics));
  const known = percents.filter((percent) => percent !== undefined);
  const rest = 100 - sum(known);
  // Yer kalmadıysa sonradan eklenen panel eşit bir pay alır, diğerleri orantılı küçülür
  const share = rest >= 1 ? rest / (percents.length - known.length) : 100 / percents.length;

  const panels = constraints.map((constraint, index) => {
    const collapsible = Boolean(constraint.collapsible);
    const collapsedSize = collapsible ? clamp(toPercent(constraint.collapsedSize, metrics) ?? 0, 0, 100) : 0;
    const max = clamp(toPercent(constraint.maxSize, metrics) ?? 100, collapsedSize, 100);
    const min = clamp(toPercent(constraint.minSize, metrics) ?? 0, collapsedSize, max);
    const percent = percents[index];
    const collapsed = collapsible && percent !== undefined && percent <= collapsedSize + EPSILON;

    return {
      size: collapsed ? collapsedSize : clamp(percent ?? share, min, max),
      min,
      max,
      collapsedSize,
      collapsible,
      collapsed,
      locked: constraint.resizable === false,
    };
  });

  return fillPanels(
    panels,
    percents.map((percent, index) => percent === undefined || !isAbsolute(sizes[index])),
  );
};

/**
 * `handle` tutamağını `delta` yüzde kaydırır ve yeni ölçüleri döner. Komşu panel sınırına dayanınca sıradaki
 * panelden devam eder. `snap` açıkken daraltma ve açma yolun yarısında, kapalıyken tek adımda gerçekleşir.
 */
export const moveHandle = (panels: SplitterPanelState[], handle: number, delta: number, snap: boolean): number[] => {
  const sizes = panels.map((panel) => panel.size);
  const before = panels.map((_, index) => index).slice(0, handle + 1).reverse();
  const after = panels.map((_, index) => index).slice(handle + 1);
  if (isSameSize(delta, 0) || before.length === 0 || after.length === 0) return sizes;

  const [growing, shrinking] = delta > 0 ? [before, after] : [after, before];
  const grower = panels[growing[0]];
  const shrinker = panels[shrinking[0]];
  const expands = grower.collapsed && !grower.locked;
  const collapses = shrinker.collapsible && !shrinker.collapsed && !shrinker.locked;
  const gap = grower.min - grower.size;
  const room = shrinker.size - shrinker.min;
  const full = shrinker.size - shrinker.collapsedSize;

  const canGrow = (index: number) => {
    const panel = panels[index];
    if (panel.locked || (panel.collapsed && index !== growing[0])) return 0;
    return Math.max(0, panel.max - panel.size);
  };
  // Daraltılabilen komşu, kendisinden sonraki panelleri itmez; yalnız kendi alanını verir
  const canShrink = (index: number) => {
    const panel = panels[index];
    if (collapses) return index === shrinking[0] ? full : 0;
    return panel.locked || panel.collapsed ? 0 : Math.max(0, panel.size - panel.min);
  };

  const limit = Math.min(sum(growing.map(canGrow)), sum(shrinking.map(canShrink)));
  let amount = Math.abs(delta);

  if (expands) {
    if (snap && amount < gap / 2) return sizes;
    amount = Math.max(amount, gap);
  }
  if (collapses && amount > room) {
    const reached = snap ? amount >= (room + full) / 2 : room < EPSILON;
    amount = reached && full <= limit + EPSILON ? full : room;
  }
  amount = Math.min(amount, limit);
  if (expands && amount < gap - EPSILON) return sizes;

  const distribute = (indexes: number[], capacity: (index: number) => number, sign: 1 | -1) => {
    let left = amount;
    indexes.forEach((index) => {
      const part = Math.min(left, capacity(index));
      sizes[index] += part * sign;
      left -= part;
    });
  };
  distribute(growing, canGrow, 1);
  distribute(shrinking, canShrink, -1);

  return sizes;
};

/** Paneli `size` yüzdesine getirir; alanı sonraki panelle, son panelde bir öncekiyle paylaşır. */
export const setPanelSize = (panels: SplitterPanelState[], index: number, size: number): number[] => {
  const last = index === panels.length - 1;
  const delta = size - panels[index].size;

  return moveHandle(
    panels.map((panel, order) => (order === index ? { ...panel, locked: false } : panel)),
    last ? index - 1 : index,
    last ? -delta : delta,
    size < panels[index].min,
  );
};

/** Tutamaktan önceki panelin inebileceği ve çıkabileceği ölçü. */
export const getHandleRange = (panels: SplitterPanelState[], handle: number) => {
  const panel = panels[handle];
  const floor = panel.collapsible ? panel.collapsedSize : panel.min;
  const next = panels[handle + 1];
  const others = next.collapsible && !next.collapsed ? [next] : panels.slice(handle + 1);
  const room = sum(others.map((other) => (other.locked || other.collapsed ? 0 : other.size - other.min)));

  return { min: floor, max: Math.min(panel.max, panel.size + room) };
};
