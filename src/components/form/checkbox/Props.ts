import {
  IBorderProps,
  IColorProps,
  ISizeProps,
  IUpperCaseProps,
  IValidationProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";

type Props = {
  label?: string;
  /** Etiketin altında, etiketle hizalı açıklama metni. */
  description?: string;
  /** Kısmi seçim (Figma Selection = Indeterminate). `checked` ile birlikte etkin olmaz. */
  indeterminate?: boolean;
} & IVariantProps<{ component: "checkbox" }> &
  IColorProps &
  IBorderProps &
  ISizeProps &
  IUpperCaseProps &
  IValidationProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "children" | "size" | "color">;

export default Props;
