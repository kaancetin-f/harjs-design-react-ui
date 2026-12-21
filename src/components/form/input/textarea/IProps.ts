import type { TextareaHTMLAttributes } from "react";
import { IValidationProps } from "../../../../libs/infrastructure/types/IGlobalProps";

interface IProps extends IValidationProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children"> {
  /** Alanın üstünde sabit duran etiket. */
  label?: string;
}

export default IProps;
