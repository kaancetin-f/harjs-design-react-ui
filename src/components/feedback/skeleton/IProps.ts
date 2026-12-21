import type { HTMLAttributes } from "react";

export type SkeletonShape = "line" | "circle" | "block";

interface IProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Line 120×10 Radius/4, Circle 32×32, Block 96×48 Radius/12. */
  shape?: SkeletonShape;
  /** Varsayılan genişliği içeriğe göre değiştirmek için (ör. `"100%"`, `240`). */
  width?: number | string;
  /** Varsayılan yüksekliği değiştirmek için. Circle'da verilmezse genişlikle aynı olur. */
  height?: number | string;
}

export default IProps;
