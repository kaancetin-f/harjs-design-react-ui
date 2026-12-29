import type { HTMLAttributes, ReactNode } from "react";
import type { IColorProps, IDisabledProps, IValidationProps } from "../../../libs/infrastructure/types/IGlobalProps";
import type { Sizes } from "../../../libs/infrastructure/types";
import type { RatingHighlight } from "./helpers";

export type { RatingHighlight };

export type RatingSize = Extract<Sizes, "xs" | "sm" | "md" | "lg">;

/** Verilmeyen metinler `config.locale` dilinden gelir. */
export interface IRatingTexts {
  /** Bir değerin ekran okuyucuya okunan adı. */
  value?: (value: number, count: number) => string;
}

export interface IRatingConfig {
  /** Öğe sayısı, yani verilebilecek en yüksek puan. */
  count?: number;
  /** Yarım puan verilebilir. */
  half?: boolean;
  /** Seçili değere yeniden tıklamak puanı 0'a döndürür. */
  clear?: boolean;
  /** Yıldızın yerine geçen ikon ya da emoji. Fonksiyon her öğe için ayrı ikon döndürür; `item` 1'den başlar. */
  icon?: ReactNode | ((item: number) => ReactNode);
  /** `fill` değere kadar bütün öğeleri, `single` yalnız seçili öğeyi doldurur. */
  highlight?: RatingHighlight;
  texts?: IRatingTexts;
  locale?: Intl.LocalesArgument;
}

interface IProps
  extends
    IColorProps,
    IDisabledProps,
    IValidationProps,
    Omit<HTMLAttributes<HTMLDivElement>, "children" | "color" | "defaultValue" | "onChange"> {
  /** Controlled değer; 0 puan verilmediğini gösterir. */
  value?: number;
  /** Uncontrolled başlangıç değeri. */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Fare bir değerin üstüne gelince o değerle, ayrılınca `null` ile çağrılır. */
  onHoverChange?: (value: number | null) => void;
  label?: string;
  /** Öğelerin altındaki açıklama metni. */
  description?: string;
  size?: RatingSize;
  /** Puanı yalnız gösterir. 4.3 gibi ara değerler orantılı doldurulur. */
  readOnly?: boolean;
  /** Form gönderiminde kullanılan alan adı. */
  name?: string;
  required?: boolean;
  config?: IRatingConfig;
}

export default IProps;
