import {
  IBorderProps,
  IColorProps,
  IDisabledProps,
  IValidationProps,
  IVariantProps,
} from "../../../libs/infrastructure/types/IGlobalProps";
import { Color } from "../../../libs/infrastructure/types";
import type { TextEditorTool } from "./helpers";

export type { TextEditorTool };

export interface IProps<T>
  extends IValidationProps,
    IColorProps,
    IDisabledProps,
    IVariantProps<{ component: "text-editor" }>,
    IBorderProps {
  name?: string;
  value?: string;
  onChange: (value?: string) => void;
  dynamicList?: {
    render: {
      display: keyof T;
      items: T[];
    };
    triggerKey?: string;
    color?: Color;
    onTagged: (tagged: T[]) => void;
  };
  height?: number;
  /** @deprecated Hiçbir etkisi yoktur, sonraki ana sürümde kaldırılacaktır. */
  multilang?: boolean;
  placeholder?: string;
  /**
   * `true` varsayılan araçları gösterir, `false` araç çubuğunu gizler.
   * Dizi verilirse yalnızca listedeki araçlar, verilen sırayla görünür; `"divider"` ayırıcı ekler.
   * @default true
   */
  toolbar?: boolean | TextEditorTool[];
  config?: {
    /** Karakter sayacı. `max` aşılınca sayaç kırmızıya döner, yazma engellenmez. */
    counter?: boolean | { max?: number };
    locale?: Intl.LocalesArgument;
  };
}

export default IProps;
