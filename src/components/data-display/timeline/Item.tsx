"use client";

import React from "react";
import type { ITimelineItemProps } from "./IProps";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { useTimeline } from "./context";

// 0 geçerli bir içeriktir; yalnız React'in render etmediği değerler boş sayılır
const hasContent = (node: React.ReactNode) => node != null && typeof node !== "boolean" && node !== "";

const Item: React.FC<ITimelineItemProps> = ({
  children,
  title,
  description,
  opposite,
  indicator,
  color,
  className,
  style,
  config,
  ...attributes
}) => {
  // hooks
  const timeline = useTimeline();

  // variables
  const isDot = !hasContent(indicator);
  const connectorType = config?.connector?.type ?? timeline.connectorType;

  // refs
  const _itemClassName: string[] = ["item"];
  if (config?.side) _itemClassName.push(`side-${config.side}`);
  _itemClassName.push(...Utils.GetClassName(undefined, undefined, color ?? timeline.color));
  if (className) _itemClassName.push(className);

  const _indicatorClassName: string[] = ["indicator"];
  if (isDot) _indicatorClassName.push("is-dot");

  return (
    <li {...attributes} className={_itemClassName.join(" ")} style={style}>
      {hasContent(opposite) && <div className="opposite">{opposite}</div>}

      <div className="axis">
        <div className={_indicatorClassName.join(" ")} aria-hidden={isDot || undefined}>
          {indicator}
        </div>
        <span className={`connector ${connectorType}`} aria-hidden />
      </div>

      <div className="content">
        {hasContent(title) && <div className="title">{title}</div>}
        {hasContent(description) && <div className="description">{description}</div>}
        {children}
      </div>
    </li>
  );
};

Item.displayName = "Timeline.Item";
export default Item;
