// Tree View'ın saf mantığı: ağaç kurma, arama, görünen satırlar, seçim ve checkbox durumu.
// Checkbox'lı ağaçta `value` yalnız en alttaki öğelerin anahtarlarını taşır; grupların durumu bundan türetilir.

export type TreeViewKey = string | number;
export type TreeViewCheckState = "none" | "some" | "all";

export type TreeViewNode<T> = {
  key: TreeViewKey;
  item: T;
  group: boolean;
  /** Alt öğeleri henüz yüklenmemiş grup. */
  lazy: boolean;
  disabled: boolean;
  /** Kökten öğeye kadar üst gruplar. */
  parents: T[];
  children: TreeViewNode<T>[];
};

/** Ekranda görünen satır; klavye ile gezinme ve aralık seçimi bu düz liste üzerinde çalışır. */
export type TreeViewRow<T> = {
  node: TreeViewNode<T>;
  parentKey?: TreeViewKey;
  expanded: boolean;
};

export type TreeViewSummary = { selected: number; total: number; state: TreeViewCheckState };

type BuildOptions<T> = {
  getKey: (item: T) => TreeViewKey;
  isDisabled?: (item: T) => boolean;
  isLazy?: (item: T) => boolean;
  /** Sonradan yüklenen alt öğeler; öğenin kendi `subitems` alanı varsa o geçerlidir. */
  loaded?: ReadonlyMap<TreeViewKey, T[]>;
};

export const getSubitems = <T extends object>(item: T): T[] | undefined => {
  const subitems = (item as { subitems?: unknown }).subitems;

  return Array.isArray(subitems) ? (subitems as T[]) : undefined;
};

/** Devre dışı bir grubun bütün alt öğeleri de devre dışı sayılır. */
export const buildTree = <T extends object>(
  data: T[],
  options: BuildOptions<T>,
  parents: T[] = [],
  parentDisabled = false,
): TreeViewNode<T>[] =>
  data.map((item) => {
    const key = options.getKey(item);
    const subitems = getSubitems(item) ?? options.loaded?.get(key);
    const lazy = subitems === undefined && Boolean(options.isLazy?.(item));
    const disabled = parentDisabled || Boolean(options.isDisabled?.(item));

    return {
      key,
      item,
      group: lazy || subitems !== undefined,
      lazy,
      disabled,
      parents,
      children: subitems ? buildTree(subitems, options, [...parents, item], disabled) : [],
    };
  });

export const flattenNodes = <T>(nodes: TreeViewNode<T>[]): TreeViewNode<T>[] =>
  nodes.flatMap((node) => [node, ...flattenNodes(node.children)]);

/** Alt öğesi olmayanlar. Boş ya da yüklenmemiş grup da kendi başına bir uçtur, böylece işaretlenebilir. */
export const collectLeaves = <T>(nodes: TreeViewNode<T>[]): TreeViewNode<T>[] =>
  nodes.flatMap((node) => (node.children.length > 0 ? collectLeaves(node.children) : [node]));

/** "Tümünü aç" ile açılacak gruplar; yüklenmemişler toplu istek başlatmamak için dışarıda kalır. */
export const getExpandableKeys = <T>(nodes: TreeViewNode<T>[]): TreeViewKey[] =>
  flattenNodes(nodes)
    .filter((node) => node.group && !node.lazy)
    .map((node) => node.key);

/**
 * Eşleşen öğeleri üst gruplarıyla bırakır. Eşleşen bir grup bütün alt öğeleriyle kalır.
 * `opened`, alt öğesi eşleştiği için aramada açık gösterilecek grupların anahtarlarıdır.
 */
export const searchTree = <T>(
  nodes: TreeViewNode<T>[],
  matches: (node: TreeViewNode<T>) => boolean,
): { nodes: TreeViewNode<T>[]; opened: Set<TreeViewKey> } => {
  const opened = new Set<TreeViewKey>();

  const visit = (list: TreeViewNode<T>[]): TreeViewNode<T>[] =>
    list.flatMap((node) => {
      if (matches(node)) return [node];

      const children = visit(node.children);
      if (children.length === 0) return [];

      opened.add(node.key);
      return [{ ...node, children }];
    });

  return { nodes: visit(nodes), opened };
};

export const flattenRows = <T>(
  nodes: TreeViewNode<T>[],
  isExpanded: (key: TreeViewKey) => boolean,
  parentKey?: TreeViewKey,
): TreeViewRow<T>[] =>
  nodes.flatMap((node) => {
    const expanded = node.group && isExpanded(node.key);
    const row: TreeViewRow<T> = { node, parentKey, expanded };

    return expanded ? [row, ...flattenRows(node.children, isExpanded, node.key)] : [row];
  });

/**
 * İşaretli uçlar. Değerde bir grubun anahtarı varsa (ör. yüklenmeden önce işaretlendiyse) devre dışı
 * olmayan bütün alt öğeleri işaretli sayılır.
 */
export const getCheckedLeaves = <T>(
  nodes: TreeViewNode<T>[],
  value: ReadonlySet<TreeViewKey>,
  inherited = false,
): Set<TreeViewKey> => {
  const checked = new Set<TreeViewKey>();

  nodes.forEach((node) => {
    const own = value.has(node.key);

    if (node.children.length > 0) {
      getCheckedLeaves(node.children, value, inherited || own).forEach((key) => checked.add(key));
    } else if (own || (inherited && !node.disabled)) {
      checked.add(node.key);
    }
  });

  return checked;
};

/**
 * Her öğenin altındaki uçların işaret özeti. Devre dışı uçlar sayıya girer ama "tümü" durumunu
 * engellemez; aksi halde kilitli bir öğe yüzünden grup hiç tam işaretlenemezdi.
 */
export const summarizeTree = <T>(
  nodes: TreeViewNode<T>[],
  checked: ReadonlySet<TreeViewKey>,
): Map<TreeViewKey, TreeViewSummary> => {
  const summaries = new Map<TreeViewKey, TreeViewSummary>();

  flattenNodes(nodes).forEach((node) => {
    const leaves = collectLeaves([node]);
    const enabled = leaves.filter((leaf) => !leaf.disabled);
    const selected = leaves.filter((leaf) => checked.has(leaf.key)).length;
    const complete = (enabled.length > 0 ? enabled : leaves).every((leaf) => checked.has(leaf.key));

    summaries.set(node.key, {
      selected,
      total: leaves.length,
      state: complete ? "all" : selected > 0 ? "some" : "none",
    });
  });

  return summaries;
};

/** Anahtarların hepsi seçiliyse seçimi kaldırır, değilse eksikleri tamamlar. */
export const toggleKeys = (selected: Iterable<TreeViewKey>, keys: TreeViewKey[]): TreeViewKey[] => {
  const next = new Set(selected);
  const allSelected = keys.length > 0 && keys.every((key) => next.has(key));

  keys.forEach((key) => (allSelected ? next.delete(key) : next.add(key)));

  return [...next];
};

/**
 * Checkbox'lı ağaçta öğeyi (grupsa altındaki uçları) çevirir. Ağaçta bulunmayan anahtarlar korunur,
 * böylece henüz yüklenmemiş öğelerin seçimi kaybolmaz.
 */
export const toggleChecked = <T>(
  tree: TreeViewNode<T>[],
  value: ReadonlySet<TreeViewKey>,
  target: TreeViewNode<T>,
): TreeViewKey[] => {
  const known = new Set(flattenNodes(tree).map((node) => node.key));
  const unknown = [...value].filter((key) => !known.has(key));
  const keys = collectLeaves([target])
    .filter((leaf) => !leaf.disabled)
    .map((leaf) => leaf.key);

  return toggleKeys([...unknown, ...getCheckedLeaves(tree, value)], keys);
};

/** Shift ile seçimde iki satır arasındaki (ikisi dahil) seçilebilir öğeler. */
export const getRangeKeys = <T>(rows: TreeViewRow<T>[], from: TreeViewKey, to: TreeViewKey): TreeViewKey[] => {
  const end = rows.findIndex((row) => row.node.key === to);
  const start = rows.findIndex((row) => row.node.key === from);
  if (end === -1) return [];

  const [first, last] = start === -1 ? [end, end] : [Math.min(start, end), Math.max(start, end)];

  return rows
    .slice(first, last + 1)
    .filter((row) => !row.node.disabled)
    .map((row) => row.node.key);
};

/**
 * Yazılan harflerle başlayan sonraki satır; sona gelince baştan sürer. Tek harf bir sonraki eşleşmeye
 * geçer, birden çok harf bulunduğu satırı da eşleştirir.
 */
export const findByPrefix = (texts: string[], current: number, prefix: string): number => {
  const start = prefix.length > 1 ? current : current + 1;

  for (let step = 0; step < texts.length; step += 1) {
    const index = (start + step) % texts.length;
    if (texts[index].startsWith(prefix)) return index;
  }

  return -1;
};
