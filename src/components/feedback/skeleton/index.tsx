import React from "react";
import IProps from "./IProps";
import "../../../assets/css/components/feedback/skeleton/styles.css";

const toLength = (value?: number | string) => (typeof value === "number" ? `${value}px` : value);

const Skeleton: React.FC<IProps> = ({ shape = "line", width, height, className, style, ...attributes }) => {
  // refs
  const _skeletonClassName: string[] = ["har-skeleton", shape];
  if (className) _skeletonClassName.push(className);

  // variables
  const size = {
    width: toLength(width),
    // Circle kare oranını korur.
    height: toLength(height ?? (shape === "circle" ? width : undefined)),
  };

  return <span {...attributes} className={_skeletonClassName.join(" ")} style={{ ...size, ...style }} aria-hidden />;
};

Skeleton.displayName = "Skeleton";
export default Skeleton;
