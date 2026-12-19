import type { ChangeEvent, InputHTMLAttributes } from "react";

export type SearchFieldSize = "sm" | "md" | "lg";

interface IProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange" | "type"> {
  /** Sm 44 / Md 52 / Lg 60px. */
  size?: SearchFieldSize;
  /** Controlled değer. */
  value?: string;
  /** Uncontrolled başlangıç değeri. */
  defaultValue?: string;
  onChange?: (value: string, event?: ChangeEvent<HTMLInputElement>) => void;
  /** Temizle düğmesine basıldığında; odak inputta kalır. */
  onClear?: () => void;
  /**
   * Alan boşken gösterilecek klavye kısayolu tuşları (ör. `["⌘", "K"]`).
   * Yalnız gerçekten çalışan bir kısayol varsa verilmelidir.
   */
  shortcut?: string[];
  config?: {
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
