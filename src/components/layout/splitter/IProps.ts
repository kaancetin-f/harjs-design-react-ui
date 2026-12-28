import type { HTMLAttributes, JSX } from "react";
import type {
  IBorderProps,
  IChildrenProps,
  IColorProps,
  IDisabledProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";
import type { SplitterSize } from "./helpers";

export type { SplitterSize };

export type SplitterOrientation = "horizontal" | "vertical";

export interface ISplitterHandle {
  /** Paneller arasındaki çizgi. */
  line?: boolean;
  /** Çizginin ortasındaki tutma işareti; öğe verilirse onun ikonu olur. */
  grip?: boolean | JSX.Element;
}

/** Verilmeyen metinler `config.locale` dilinden gelir. */
export interface ISplitterTexts {
  /** Tutamağın erişilebilir adı; `index` tutamaktan önceki panelin sırasıdır (0'dan başlar). */
  handle?: string | ((index: number) => string);
}

export interface ISplitterConfig {
  handle?: ISplitterHandle;
  /** Ok tuşlarının bir basışta kaydırdığı ölçü. Shift ile 10 katı kayar. */
  keyboardStep?: SplitterSize;
  /** Tutamağa çift tıklamak bütün panelleri `defaultSize` ölçüsüne döndürür. */
  resetOnDoubleClick?: boolean;
  texts?: ISplitterTexts;
  locale?: Intl.LocalesArgument;
}

interface IProps
  extends
    IChildrenProps,
    IVariantProps<{ component: "splitter" }>,
    IColorProps,
    IBorderProps,
    IDisabledProps,
    Omit<HTMLAttributes<HTMLDivElement>, "children" | "color" | "onResize"> {
  /** `horizontal` panelleri yan yana, `vertical` alt alta dizer. */
  orientation?: SplitterOrientation;
  /** Controlled: panellerin ölçüleri, ekrandaki sırayla. */
  sizes?: SplitterSize[];
  onResizeStart?: (sizes: SplitterSize[]) => void;
  onResize?: (sizes: SplitterSize[]) => void;
  onResizeEnd?: (sizes: SplitterSize[]) => void;
  config?: ISplitterConfig;
}

export interface ISplitterPanelConfig {
  /** Başlangıç ölçüsü. Verilmezse panel kalan alanı diğer ölçüsüz panellerle eşit paylaşır. */
  defaultSize?: SplitterSize;
  minSize?: SplitterSize;
  maxSize?: SplitterSize;
  /** Panel `minSize` altına sürüklenince `collapsedSize` ölçüsüne daralır. */
  collapsible?: boolean;
  collapsedSize?: SplitterSize;
  /** `false` panelin iki yanındaki tutamakları kapatır. */
  resizable?: boolean;
}

export interface ISplitterPanelProps extends IChildrenProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  onCollapse?: (collapsed: boolean) => void;
  config?: ISplitterPanelConfig;
}

export default IProps;
