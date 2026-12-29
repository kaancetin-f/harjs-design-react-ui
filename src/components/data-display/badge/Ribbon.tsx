"use client";

import React from "react";
import { IRibbonProps } from "./IProps";
import Utils from "../../../libs/infrastructure/shared/Utils";

const BadgeRibbon: React.FC<IRibbonProps> = ({
  children,
  text,
  status = "danger",
  color,
  placement = "end",
  disabled,
  className,
}) => {
  // refs
  const _ribbonClassName: string[] = [
    "har-badge-ribbon-host",
    `placement-${placement}`,
    ...Utils.GetClassName(undefined, color ? undefined : status, color, undefined, undefined, undefined, className),
  ];
  if (disabled) _ribbonClassName.push("disabled");

  return (
    <div className={_ribbonClassName.join(" ")}>
      {children}
      <span className="har-badge-ribbon">{text}</span>
    </div>
  );
};

BadgeRibbon.displayName = "Badge.Ribbon";
export default BadgeRibbon;
