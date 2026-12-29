import type { Dispatch, HTMLAttributes, JSX, ReactNode, SetStateAction } from "react";
import type { IChildrenProps } from "../../../libs/infrastructure/types/IGlobalProps";
import type { Sizes } from "../../../libs/infrastructure/types";
import type { TooltipDirection } from "../tooltip/position";

export type ToggleTipSize = Extract<Sizes, "xs" | "sm" | "md" | "lg">;

export type ToggleTipDirection = TooltipDirection;

/** Verilmeyen metinler `config.locale` dilinden gelir. */
export interface IToggleTipTexts {
  /** Hazır bilgi butonunun ekran okuyucuya okunan adı. */
  trigger?: string;
  /** Açılan panelin ekran okuyucuya okunan adı. */
  panel?: string;
}

export interface IToggleTipConfig {
  /** Tercih edilen yön. Sığmazsa karşı tarafa, o da olmazsa en geniş tarafa açılır. */
  direction?: ToggleTipDirection;
  /** Panelden tetikleyiciyi gösteren ok. */
  arrow?: boolean;
  /** Tetikleyici ile panel arasındaki boşluk (px). */
  gap?: number;
  close?: {
    /** Escape ile kapanır. */
    escape?: boolean;
    /** Dışarı tıklanınca ya da focus dışarı çıkınca kapanır. */
    outside?: boolean;
  };
  focus?: {
    /** Açılınca focus panele geçer. */
    auto?: boolean;
    /** Kapanınca focus tetikleyiciye döner. */
    restore?: boolean;
  };
  /** `children` verilmediğinde gösterilen bilgi butonunun ikonu. */
  icon?: JSX.Element;
  texts?: IToggleTipTexts;
  locale?: Intl.LocalesArgument;
}

interface IProps extends Partial<IChildrenProps>, Omit<HTMLAttributes<HTMLDivElement>, "children" | "content"> {
  /** Panelde gösterilen içerik. */
  content: ReactNode;
  size?: ToggleTipSize;
  /** Controlled açılıp kapanma. */
  open?: {
    get: boolean;
    set: Dispatch<SetStateAction<boolean>>;
  };
  /** Uncontrolled başlangıç durumu. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  config?: IToggleTipConfig;
}

export default IProps;
