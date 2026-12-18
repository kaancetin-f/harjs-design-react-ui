import { Color } from "../../../libs/infrastructure/types";
import {
  IColorProps,
  ISizeProps,
} from "../../../libs/infrastructure/types/IGlobalProps";

interface IProps extends IColorProps, ISizeProps {
  value: number;
  /**
   * Inverts value-based color inference (`config.autoColor`). Does not change fill direction.
   * Ignored when `color` is set.
   */
  reverse?: boolean;
  isVisibleValue?: boolean;
  /** Palette color. Defaults to `"primary"` (Figma Brand). */
  color?: Color;
  /**
   * `"line"` is the default bar. `"circle"` is a round ring.
   * Size sets bar height for `"line"` and diameter for `"circle"`.
   */
  type?: "line" | "circle";
  config?: {
    /** Picks the color from the value bands (red, orange, blue, green). Ignored when `color` is set. */
    autoColor?: boolean;
  };
}

export default IProps;
