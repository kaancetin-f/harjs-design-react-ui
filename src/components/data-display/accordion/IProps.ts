import type { HTMLAttributes, ReactNode } from "react";

export type AccordionIndicator = "chevron" | "plus" | "plus-minus" | "chevron-close";

export interface IAccordionItem {
  key: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

interface IProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  items: IAccordionItem[];
  /** Aynı anda birden fazla öğenin açık kalmasına izin verir. */
  multiple?: boolean;
  /** Controlled: açık öğelerin anahtarları. */
  value?: string[];
  /** Uncontrolled başlangıçta açık öğeler. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  config?: {
    /** Figma Accordion Header Indicator: Chevron, Plus / close, Plus / minus, Chevron / close. */
    indicator?: AccordionIndicator;
  };
}

export default IProps;
