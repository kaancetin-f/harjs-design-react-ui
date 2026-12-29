import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from "react";
import type { Color, Sizes } from "../../../libs/infrastructure/types";
import type {
  IBorderProps,
  IChildrenProps,
  IColorProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";

export type TimelineSize = Exclude<Sizes, "xs" | "2xl">;

/** İçeriğin çizgiye göre tarafı. */
export type TimelineSide = "start" | "end";

export type TimelineConnectorType = "solid" | "dashed" | "dotted";

export interface ITimelineConfig {
  /** `alternate` içerikleri sırayla çizginin iki yanına dizer. */
  side?: TimelineSide | "alternate";
  connector?: {
    type?: TimelineConnectorType;
    /** Son öğeden sonra da çizgi gösterir; liste devam ediyorsa kullanılır. */
    last?: boolean;
  };
}

interface IProps
  extends
    IChildrenProps,
    IVariantProps<{ component: "timeline" }>,
    IColorProps,
    IBorderProps,
    Omit<HTMLAttributes<HTMLOListElement>, "children" | "color"> {
  size?: TimelineSize;
  config?: ITimelineConfig;
}

export interface ITimelineItemConfig {
  /** Yalnız Timeline'ın `config.side` değeri `alternate` iken öğenin tarafını sabitler. */
  side?: TimelineSide;
  /** Bu öğeden sonrakine inen çizgi. */
  connector?: { type?: TimelineConnectorType };
}

export interface ITimelineItemProps
  extends IChildrenProps, Omit<LiHTMLAttributes<HTMLLIElement>, "children" | "color" | "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** Çizginin öbür yanındaki içerik, ör. tarih. */
  opposite?: ReactNode;
  /** İşaretin içi: ikon, sayı ya da Avatar. Verilmezse nokta gösterilir. */
  indicator?: ReactNode;
  /** Verilmezse Timeline'ın rengi kullanılır. */
  color?: Color;
  config?: ITimelineItemConfig;
}

export default IProps;
