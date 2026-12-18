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
  const classNames: string[] = [
    "har-badge-ribbon-host",
    `placement-${placement}`,
    ...Utils.GetClassName(undefined, color ? undefined : status, color, undefined, undefined, undefined, className),
  ];

  if (disabled) classNames.push("disabled");

  return (
    <div className={classNames.join(" ")}>
      {children}
      <span className="har-badge-ribbon">{text}</span>
    </div>
  );
};

BadgeRibbon.displayName = "Badge.Ribbon";
export default BadgeRibbon;
