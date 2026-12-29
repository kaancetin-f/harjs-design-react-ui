import type { HTMLAttributes, ReactNode } from "react";
import type { Sizes } from "../../../libs/infrastructure/types";
import type {
  IBorderProps,
  IColorProps,
  IDisabledProps,
  IValidationProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";
import type { SliderCollision, SliderOrigin } from "./helpers";

export type { SliderCollision, SliderOrigin };

export type SliderOrientation = "horizontal" | "vertical";
export type SliderSize = Extract<Sizes, "sm" | "md" | "lg">;
export type SliderThumbAlignment = "contain" | "center";

export interface ISliderMark {
  value: number;
  label?: ReactNode;
}

export interface ISliderThumb {
  /** `contain` tutamağı rayın içinde tutar, `center` uçlarda yarısı kadar dışarı taşırır. */
  alignment?: SliderThumbAlignment;
  /** Sürüklenen tutamak komşusuna gelince: durur, komşusunu iter ya da yer değiştirir. */
  collision?: SliderCollision;
  /** Tutamaklar arasında kalması gereken en az adım sayısı. */
  minSteps?: number;
  /** Tutamağın içindeki ikon; fonksiyon verilirse tutamağın sırasını (0'dan başlar) alır. */
  icon?: ReactNode | ((index: number) => ReactNode);
  /** Sürüklerken ve klavye odağında değeri Tooltip ile gösterir. */
  tooltip?: boolean;
}

/** Verilmeyen metinler `config.locale` dilinden gelir. */
export interface ISliderTexts {
  /** Tutamağın erişilebilir adı; `index` tutamağın sırasıdır (0'dan başlar). */
  thumb?: string | ((index: number) => string);
}

export interface ISliderConfig {
  min?: number;
  max?: number;
  step?: number;
  /** Shift + ok ve PageUp / PageDown adımı. Verilmezse `step` değerinin 10 katı. */
  largeStep?: number;
  /** Tek değerde rayın dolmaya başladığı yer. */
  origin?: SliderOrigin;
  marks?: (number | ISliderMark)[];
  /** Değeri etiketin karşısında gösterir. */
  showValue?: boolean;
  /** Görünen ve ekran okuyucuya okunan değer metni. */
  format?: (value: number) => string;
  thumb?: ISliderThumb;
  texts?: ISliderTexts;
  locale?: Intl.LocalesArgument;
}

export interface IMultiple {
  /** Her değer için bir tutamak çizilir. */
  multiple: true;
  /** Controlled: küçükten büyüğe değerler. */
  value?: number[];
  /** Uncontrolled başlangıç; verilmezse `[min, max]`. */
  defaultValue?: number[];
  onChange?: (value: number[]) => void;
  /** Sürükleme bırakıldığında ya da klavye adımından sonra bir kez çalışır. */
  onChangeEnd?: (value: number[]) => void;
}

export interface ISingle {
  multiple?: false;
  value?: number;
  /** Uncontrolled başlangıç; verilmezse `min`. */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Sürükleme bırakıldığında ya da klavye adımından sonra bir kez çalışır. */
  onChangeEnd?: (value: number) => void;
}

type Props = {
  label?: string;
  size?: SliderSize;
  orientation?: SliderOrientation;
  readOnly?: boolean;
  /** Form gönderimindeki ad; çoklu değerde her değer aynı adla gönderilir. */
  name?: string;
  config?: ISliderConfig;
} & (IMultiple | ISingle) &
  IVariantProps<{ component: "slider" }> &
  IColorProps &
  IBorderProps &
  IValidationProps &
  IDisabledProps &
  Omit<HTMLAttributes<HTMLDivElement>, "children" | "color" | "defaultValue" | "onChange">;

export default Props;
