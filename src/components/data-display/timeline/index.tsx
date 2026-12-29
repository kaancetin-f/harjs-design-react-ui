"use client";

import React, { useMemo } from "react";
import type IProps from "./IProps";
import "../../../assets/css/components/data-display/timeline/styles.css";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { TimelineContext } from "./context";
import Item from "./Item";

const TimelineBase: React.FC<IProps> = ({
  children,
  variant = "filled",
  color = "primary",
  size = "md",
  border = { radius: "full" },
  className,
  style,
  config,
  ...attributes
}) => {
  // refs
  const _timelineClassName: string[] = [
    "har-timeline",
    `side-${config?.side ?? "end"}`,
    ...Utils.GetClassName(variant, undefined, undefined, border, size),
  ];
  if (config?.connector?.last) _timelineClassName.push("has-last-connector");
  if (className) _timelineClassName.push(className);

  // hooks
  const connectorType = config?.connector?.type ?? "solid";
  const context = useMemo(() => ({ color, connectorType }), [color, connectorType]);

  return (
    // list-style: none, Safari'de liste rolünü kaldırdığı için rol açıkça verilir
    <ol role="list" {...attributes} className={_timelineClassName.join(" ")} style={style}>
      <TimelineContext.Provider value={context}>{children}</TimelineContext.Provider>
    </ol>
  );
};

type TimelineComponent = typeof TimelineBase & { Item: typeof Item };

const Timeline = TimelineBase as TimelineComponent;
Timeline.Item = Item;
Timeline.displayName = "Timeline";

export default Timeline;
