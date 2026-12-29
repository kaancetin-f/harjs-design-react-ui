import type { InputHTMLAttributes } from "react";
import type { InputTagRejection } from "../../../../libs/infrastructure/types";
import type {
  IBorderProps,
  IColorProps,
  IIconProps,
  ISizeProps,
  IUpperCaseProps,
  IValidationProps,
  IVariantProps,
} from "../../../../libs/infrastructure/types/IGlobalProps";

/** Tek bir etiketin (Chip) görünümü. */
export interface ITagAppearance extends IVariantProps, IColorProps, IBorderProps, ISizeProps, IIconProps {}

interface IProps
  extends
    IVariantProps<{ component: "input" }>,
    IColorProps,
    IBorderProps,
    ISizeProps,
    IUpperCaseProps,
    IValidationProps,
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      "children" | "color" | "size" | "type" | "value" | "defaultValue" | "onChange" | "max" | "min" | "step"
    > {
  /** Alanın üstünde sabit duran etiket. Verilmezse placeholder yüzen etiket olur. */
  label?: string;
  /** Etiketler. Verilirse bileşen controlled çalışır. */
  value?: string[];
  /** Uncontrolled kullanımda başlangıç etiketleri. */
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  /** Yazılmakta olan metin. Verilirse metin controlled olur. */
  inputValue?: string;
  defaultInputValue?: string;
  onInputChange?: (text: string) => void;
  /** En fazla etiket sayısı. */
  max?: number;
  /** Eklemeden (ve düzenlemeyi kaydetmeden) önce metni dönüştürür. Varsayılan: baştaki ve sondaki boşlukları siler. */
  sanitize?: (value: string) => string;
  /** `false` dönerse etiket eklenmez. `tags`, diğer etiketlerdir. */
  validate?: (value: string, tags: string[]) => boolean;
  /** Etiket kabul edilmediğinde çalışır. */
  onReject?: (rejection: InputTagRejection) => void;
  /** Klavye ya da tıklama ile vurgulanan etiket değiştiğinde çalışır. */
  onHighlight?: (tag: { index: number; value: string } | undefined) => void;
  /** Etiketlerin görünümü; fonksiyon verilirse etiket başına belirlenir. */
  tag?: ITagAppearance | ((value: string, index: number) => ITagAppearance | undefined);
  config?: {
    /** Yazılınca etiketi ekleyen, yapıştırınca metni bölen ayırıcı. Varsayılan: ",". */
    delimiter?: string | RegExp;
    /** Ayırıcı ya da satır sonu içeren yapıştırmayı etiketlere böler. Varsayılan: true. */
    paste?: boolean;
    /** Alandan çıkınca yazılı metni etikete çevirir ("add") ya da siler ("clear"). Verilmezse metin kalır. */
    blur?: "add" | "clear";
    /** Aynı etiketin birden çok kez eklenmesine izin verir. Varsayılan: false. */
    duplicates?: boolean;
    /** `max` aşılabilir; aşıldığında alan hatalı görünür. Varsayılan: false. */
    overflow?: boolean;
    /** Çift tıklama ya da Enter ile yerinde düzenleme. Varsayılan: false. */
    editable?: boolean;
    /** Tümünü temizle düğmesi. Varsayılan: true. */
    clear?: boolean;
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
