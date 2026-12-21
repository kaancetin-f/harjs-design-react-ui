import {
  IBorderProps,
  IChildrenProps,
  IColorProps,
  ISizeProps,
  IUpperCaseProps,
  IValidationProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";

interface IProps
  extends
    IChildrenProps,
    IVariantProps<{ component: "input" }>,
    IColorProps,
    IBorderProps,
    ISizeProps,
    IUpperCaseProps,
    IValidationProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "children" | "color" | "size"> {
  /** Alanın üstünde sabit duran etiket (Standard Input). Verilmezse placeholder yüzen etiket olur. */
  label?: string;
  config?: {
    /** type="password" iken sağdaki göster/gizle düğmesi. Varsayılan: true. */
    passwordToggle?: boolean;
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
