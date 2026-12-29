import type { HTMLAttributes, JSX, ReactNode } from "react";
import type {
  IBorderProps,
  IColorProps,
  IDisabledProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";
import type { Sizes } from "../../../libs/infrastructure/types";
import type ButtonProps from "../../form/button/IProps";
import type { TreeViewKey } from "./helpers";

export type { TreeViewKey };

export type TreeViewSize = Extract<Sizes, "xs" | "sm" | "md" | "lg">;

export interface ITreeViewRenderInfo<T> {
  /** Kardeşleri arasındaki sırası. */
  index: number;
  /** Kök öğe 0, her `subitems` seviyesi 1 artar. */
  level: number;
  group: boolean;
  expanded: boolean;
  /** Alt öğeleri `loadItems` ile yükleniyor. */
  loading: boolean;
  disabled: boolean;
  /** Seçili ya da (`config.checkbox` ile) işaretli; grupta bütün alt öğeler işaretliyse `true`. */
  selected: boolean;
  indeterminate: boolean;
  /** Altındaki en uç öğelerden seçili olanların sayısı. */
  selectedCount: number;
  /** Altındaki en uç öğelerin sayısı. */
  totalCount: number;
  /** Kökten öğeye kadar üst gruplar. */
  parents: T[];
}

/** Verilmeyen metinler `config.locale` dilinden gelir. */
export interface ITreeViewTexts {
  search?: string;
  expandAll?: string;
  collapseAll?: string;
  /** Ağaçta hiç öğe yokken gösterilir. */
  empty?: ReactNode;
  /** Aramayla eşleşen öğe yokken gösterilir. */
  noResults?: ReactNode;
  /** Açılan grubun alt öğesi yokken gösterilir. */
  groupEmpty?: ReactNode;
  loadError?: string;
  retry?: string;
}

export interface ITreeViewConfig {
  /** Ağacın üstündeki başlık; erişilebilir adı da buradan alınır. */
  title?: ReactNode;
  search?: boolean;
  /** Tümünü aç/kapat düğmesi; nesne verilirse düğmenin görünümü değişir. */
  expandAll?: boolean | Pick<ButtonProps, "variant" | "color" | "border" | "size">;
  /** `row`: satıra tıklamak grubu açar. `icon`: grup yalnız ok ikonundan açılır. */
  expandOn?: "row" | "icon";
  /** Alt öğelerin girintisi. Girinti yoksa kılavuz çizgisi de çizilmez. */
  indent?: boolean;
  /** Açık grubun altındaki dikey kılavuz çizgisi. */
  guide?: boolean;
  animation?: boolean;
  /** `collapse` verilmezse açık grupta `expand` ikonu 90 derece döner. */
  icons?: Partial<Record<"expand" | "collapse" | "search", JSX.Element>>;
  texts?: ITreeViewTexts;
  locale?: Intl.LocalesArgument;
}

export interface IMultiple<T> {
  multiple: true;
  /** Controlled. `config.checkbox` ile yalnız en uç öğelerin anahtarlarını taşır. */
  value?: TreeViewKey[];
  /** Uncontrolled başlangıç değeri. */
  defaultValue?: TreeViewKey[];
  onChange?: (value: TreeViewKey[], items: T[]) => void;
  /** `checkbox`: satırlara checkbox ekler; grup işaretlenince alt öğeleri de işaretlenir. */
  config?: ITreeViewConfig & { checkbox?: boolean };
}

export interface ISingle<T> {
  multiple?: false;
  /** Controlled; seçim yoksa `null` verilir. */
  value?: TreeViewKey | null;
  /** Uncontrolled başlangıç değeri. */
  defaultValue?: TreeViewKey | null;
  onChange?: (value: TreeViewKey, item: T) => void;
  config?: ITreeViewConfig & { checkbox?: false };
}

type Props<T extends object> = {
  /** İç içe öğeler `subitems` alanında verilir. */
  data: T[];
  itemKey: (item: T) => TreeViewKey;
  /** Öğeler yan yana dizilir; ikon ve metin birlikte dönebilir. */
  renderItem: (item: T, info: ITreeViewRenderInfo<T>) => ReactNode;
  size?: TreeViewSize;
  /** Controlled: açık grupların anahtarları. */
  expanded?: TreeViewKey[];
  /** Uncontrolled başlangıç değeri; `true` bütün grupları açar. */
  defaultExpanded?: boolean | TreeViewKey[];
  onExpand?: (expanded: TreeViewKey[]) => void;
  /** Alt öğeleri sonradan yüklenecek gruplar. `loadItems` ile birlikte kullanılır. */
  itemLazy?: (item: T) => boolean;
  /** Grup ilk açıldığında çağrılır; sonucu bileşen saklar. */
  loadItems?: (item: T) => Promise<T[]>;
  /** Seçilemeyen öğeler. Devre dışı grubun alt öğeleri de devre dışıdır. */
  itemDisabled?: (item: T) => boolean;
  /** Aramada kullanılacak metin. Verilmezse öğenin düz metin ve sayı alanları aranır. */
  searchText?: (item: T) => string;
} & (IMultiple<T> | ISingle<T>) &
  IVariantProps<{ component: "tree-view" }> &
  IColorProps &
  IBorderProps &
  IDisabledProps &
  Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children" | "color">;

export default Props;
