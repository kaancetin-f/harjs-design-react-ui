// Transfer List'in saf mantığı: ağaç kurma, taraflara ayırma, arama, seçim ve taşıma.
// `value` her zaman yalnız yaprak (alt öğesi olmayan) öğelerin anahtarlarını taşır; gruplar bundan türetilir.

export type TransferListKey = string | number;
export type TransferListSide = "source" | "target";
export type TransferListDirection = "right" | "left";
export type TransferListMode = "tree" | "flat";
export type TransferListCheckState = "none" | "some" | "all";

export type TransferListNode<T> = {
  key: TransferListKey;
  item: T;
  group: boolean;
  disabled: boolean;
  /** Kökten öğeye kadar üst gruplar; düz listede öğenin nereden geldiğini göstermeye yarar. */
  parents: T[];
  children: TransferListNode<T>[];
};

export type TransferListRow<T> = {
  node: TransferListNode<T>;
  level: number;
  /** Kardeşleri arasındaki sırası (0'dan başlar). */
  index: number;
  siblings: number;
  parentKey?: TransferListKey;
  expanded: boolean;
};

export const getSubitems = <T extends object>(item: T): T[] | undefined => {
  const subitems = (item as { subitems?: unknown }).subitems;

  return Array.isArray(subitems) ? (subitems as T[]) : undefined;
};

/** Devre dışı bir grubun bütün alt öğeleri de devre dışı sayılır. */
export const buildTree = <T extends object>(
  data: T[],
  getKey: (item: T) => TransferListKey,
  isDisabled?: (item: T) => boolean,
  parents: T[] = [],
  parentDisabled = false,
): TransferListNode<T>[] =>
  data.map((item) => {
    const subitems = getSubitems(item);
    const disabled = parentDisabled || Boolean(isDisabled?.(item));

    return {
      key: getKey(item),
      item,
      group: subitems !== undefined,
      disabled,
      parents,
      children: subitems ? buildTree(subitems, getKey, isDisabled, [...parents, item], disabled) : [],
    };
  });

export const collectLeaves = <T>(nodes: TransferListNode<T>[]): TransferListNode<T>[] =>
  nodes.flatMap((node) => (node.group ? collectLeaves(node.children) : [node]));

/** Yaprakları süzer; içinde yaprak kalmayan gruplar da düşer. */
const pruneTree = <T>(
  nodes: TransferListNode<T>[],
  keep: (leaf: TransferListNode<T>) => boolean,
): TransferListNode<T>[] =>
  nodes.flatMap((node) => {
    if (!node.group) return keep(node) ? [node] : [];

    const children = pruneTree(node.children, keep);
    return children.length > 0 ? [{ ...node, children }] : [];
  });

/** Bir panelde görünecek ağaç. `flat` biçiminde hedef panel yalnız yaprakları düz liste olarak alır. */
export const getSideNodes = <T>(
  nodes: TransferListNode<T>[],
  value: ReadonlySet<TransferListKey>,
  side: TransferListSide,
  mode: TransferListMode,
): TransferListNode<T>[] => {
  const pruned = pruneTree(nodes, (leaf) => value.has(leaf.key) === (side === "target"));

  return side === "target" && mode === "flat" ? collectLeaves(pruned) : pruned;
};

/** Büyük/küçük harf ve Türkçe i/ı farkını yok sayar: "istanbul" ile "İSTANBUL" eşleşir. */
export const normalizeText = (text: string, locale?: string): string =>
  text.toLocaleLowerCase(locale).replace(/\u0307/g, "").replace(/ı/g, "i");

/** `searchText` verilmediğinde öğenin düz metin ve sayı alanları aranır; anahtar ve alt öğeler aranmaz. */
export const getDefaultSearchText = <T extends object>(item: T, key: TransferListKey): string =>
  Object.values(item)
    .filter((value) => (typeof value === "string" || typeof value === "number") && value !== key)
    .join(" ");

/**
 * Metinle eşleşen öğeleri bırakır. Eşleşen bir grup bütün alt öğeleriyle kalır.
 * `opened`, alt öğesi eşleştiği için aramada açık gösterilmesi gereken grupların anahtarlarıdır.
 */
export const searchTree = <T>(
  nodes: TransferListNode<T>[],
  text: string,
  getText: (node: TransferListNode<T>) => string,
  locale?: string,
): { nodes: TransferListNode<T>[]; opened: Set<TransferListKey> } => {
  const opened = new Set<TransferListKey>();
  const needle = normalizeText(text.trim(), locale);
  if (!needle) return { nodes, opened };

  const visit = (list: TransferListNode<T>[]): TransferListNode<T>[] =>
    list.flatMap((node) => {
      if (normalizeText(getText(node), locale).includes(needle)) return [node];

      const children = visit(node.children);
      if (children.length === 0) return [];

      opened.add(node.key);
      return [{ ...node, children }];
    });

  return { nodes: visit(nodes), opened };
};

/** Açık grupların altını da ekleyerek ağacı ekranda görünen satırlara çevirir. */
export const flattenRows = <T>(
  nodes: TransferListNode<T>[],
  isExpanded: (key: TransferListKey) => boolean,
  level = 0,
  parentKey?: TransferListKey,
): TransferListRow<T>[] =>
  nodes.flatMap((node, index) => {
    const expanded = node.group && isExpanded(node.key);
    const row: TransferListRow<T> = { node, level, index, siblings: nodes.length, parentKey, expanded };

    return expanded ? [row, ...flattenRows(node.children, isExpanded, level + 1, node.key)] : [row];
  });

export const getEnabledKeys = <T>(nodes: TransferListNode<T>[]): TransferListKey[] =>
  collectLeaves(nodes)
    .filter((leaf) => !leaf.disabled)
    .map((leaf) => leaf.key);

/** Panelde artık bulunmayan ya da devre dışı kalan anahtarları seçimden düşürür. */
export const getActiveSelection = <T>(
  nodes: TransferListNode<T>[],
  selected: ReadonlySet<TransferListKey>,
): TransferListKey[] => getEnabledKeys(nodes).filter((key) => selected.has(key));

/** Seçilen/toplam sayacı ve checkbox durumu. Devre dışı öğeler toplama girer, durumu etkilemez. */
export const getSelectionSummary = <T>(
  nodes: TransferListNode<T>[],
  selected: ReadonlySet<TransferListKey>,
): { selected: number; total: number; enabled: number; state: TransferListCheckState } => {
  const enabled = getEnabledKeys(nodes);
  const count = enabled.filter((key) => selected.has(key)).length;

  return {
    selected: count,
    total: collectLeaves(nodes).length,
    enabled: enabled.length,
    state: count === 0 ? "none" : count === enabled.length ? "all" : "some",
  };
};

/** Anahtarların hepsi seçiliyse seçimi kaldırır, değilse eksikleri tamamlar. */
export const toggleKeys = (
  selected: ReadonlySet<TransferListKey>,
  keys: TransferListKey[],
): Set<TransferListKey> => {
  const next = new Set(selected);
  const allSelected = keys.length > 0 && keys.every((key) => next.has(key));

  keys.forEach((key) => (allSelected ? next.delete(key) : next.add(key)));

  return next;
};

/** Yeni `value`. Veride olmayan anahtarlar korunur, böylece sonradan yüklenen öğeler yerini kaybetmez. */
export const transferKeys = (
  value: TransferListKey[],
  keys: TransferListKey[],
  direction: TransferListDirection,
): TransferListKey[] => {
  if (direction === "right") return [...new Set([...value, ...keys])];

  const moved = new Set(keys);
  return value.filter((key) => !moved.has(key));
};

/** Panel ağacını tekrar kullanıcı verisine çevirir; grupların `subitems` alanı yalnız paneldekileri içerir. */
export const toItems = <T extends object>(nodes: TransferListNode<T>[]): T[] =>
  nodes.map((node) => (node.group ? { ...node.item, subitems: toItems(node.children) } : node.item));

export const resolveSide = (
  option: boolean | { source?: boolean; target?: boolean } | undefined,
  side: TransferListSide,
): boolean => (typeof option === "object" ? (option[side] ?? true) : (option ?? true));
