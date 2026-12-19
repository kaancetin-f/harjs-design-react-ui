import type { HTMLAttributes, ReactNode } from "react";

export type SegmentedControlSize = "sm" | "md";

export type SegmentedControlOption = {
  value: string;
  /** Görünen metin. Yalnız ikonlu seçeneklerde `aria-label` zorunludur. */
  label?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
};

interface IProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: SegmentedControlOption[];
  /** Controlled seçili değer. */
  value?: string;
  /** Uncontrolled başlangıç değeri; verilmezse ilk etkin seçenek. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Sm 36 / Md 44px. */
  size?: SegmentedControlSize;
  /** Radio grubunun adı; form gönderiminde kullanılır. */
  name?: string;
  disabled?: boolean;
}

export default IProps;
