import type { HTMLAttributes, JSX, ReactNode } from "react";
import type { IDisabledProps } from "../../../libs/infrastructure/types/IGlobalProps";
import type ButtonProps from "../../form/button/IProps";
import type { TransferListDirection, TransferListKey, TransferListMode, TransferListSide } from "./helpers";

export type { TransferListDirection, TransferListKey, TransferListMode, TransferListSide };

export type TransferListActionName = "moveRight" | "moveAllRight" | "moveLeft" | "moveAllLeft";

/** `false` düğmeyi gizler; nesne verilirse düğmenin görünümü ve erişilebilir adı değişir. */
export type TransferListAction =
  | boolean
  | ({ label?: string } & Pick<ButtonProps, "variant" | "color" | "border" | "size">);

/** Tek değer iki paneli birden, nesne her paneli ayrı ayarlar. */
export type TransferListSideOption = boolean | { source?: boolean; target?: boolean };

export interface ITransferListRenderInfo<T> {
  /** Kardeşleri arasındaki sırası. */
  index: number;
  side: TransferListSide;
  /** Kök öğe 0, her `subitems` seviyesi 1 artar. */
  level: number;
  group: boolean;
  expanded: boolean;
  disabled: boolean;
  /** Grupta bütün alt öğeler seçiliyse `true`. */
  selected: boolean;
  indeterminate: boolean;
  selectedCount: number;
  totalCount: number;
  /** Kökten öğeye kadar üst gruplar. */
  parents: T[];
}

export interface ITransferListPanel {
  /** Fonksiyon verilirse paneldeki öğe sayısını alır: `(count) => "Seçilenler (" + count + ")"`. */
  title?: ReactNode | ((count: number) => ReactNode);
  searchPlaceholder?: string;
  selectAllLabel?: string;
  /** Tümünü seç satırının sağındaki sayaç. */
  countLabel?: (count: number) => ReactNode;
  /** Panelde öğe yokken gösterilir. */
  empty?: ReactNode;
}

export interface ITransferListChange<T> {
  direction: TransferListDirection;
  /** Bu işlemde taşınan öğelerin anahtarları. */
  moved: TransferListKey[];
  /** Hedef panelin içeriği; `config.transferMode` ne ise o biçimdedir (ağaç ya da düz liste). */
  items: T[];
}

interface IProps<T extends object>
  extends IDisabledProps, Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children"> {
  /** İç içe öğeler `subitems` alanında verilir. */
  data: T[];
  itemKey: (item: T) => TransferListKey;
  renderItem: (item: T, info: ITransferListRenderInfo<T>) => ReactNode;
  /** Controlled: hedef paneldeki yaprak öğelerin anahtarları. */
  value?: TransferListKey[];
  /** Uncontrolled başlangıç değeri. */
  defaultValue?: TransferListKey[];
  onChange?: (value: TransferListKey[], change: ITransferListChange<T>) => void;
  /** Aramada kullanılacak metin. Verilmezse öğenin düz metin ve sayı alanları aranır. */
  searchText?: (item: T) => string;
  /** Seçilemeyen ve taşınamayan öğeler. Devre dışı grubun alt öğeleri de devre dışıdır. */
  itemDisabled?: (item: T) => boolean;
  config?: {
    /** Kaynak (sol) panelin metinleri. */
    source?: ITransferListPanel;
    /** Hedef (sağ) panelin metinleri. */
    target?: ITransferListPanel;
    /** Taşıma düğmeleri. */
    action?: Partial<Record<TransferListActionName, TransferListAction>>;
    /** `collapse` verilmezse açık grupta `expand` ikonu 90 derece döner. */
    icons?: Partial<Record<TransferListActionName | "expand" | "collapse" | "search", JSX.Element>>;
    /** `tree`: hedefte gruplar korunur. `flat`: hedefte yalnız alt öğeler düz liste olur. */
    transferMode?: TransferListMode;
    search?: TransferListSideOption;
    selectAll?: TransferListSideOption;
    checkbox?: TransferListSideOption;
    /** Grup satırındaki seçilen/toplam sayacı. */
    counter?: TransferListSideOption;
    /** Grupların başlangıçta açık olup olmadığı. */
    defaultExpanded?: boolean;
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
