"use client";

import { createContext, useContext } from "react";
import type { Color } from "../../../libs/infrastructure/types";
import type { TimelineConnectorType } from "./IProps";

interface ITimelineContext {
  color: Color;
  connectorType: TimelineConnectorType;
}

export const TimelineContext = createContext<ITimelineContext>({ color: "primary", connectorType: "solid" });

export const useTimeline = () => useContext(TimelineContext);
