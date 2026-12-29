"use client";

import { createContext, useContext } from "react";
import type { SplitterSize } from "./helpers";

/** Paneller ekrandaki sıralarıyla (0'dan başlar) seçilir. */
export interface ISplitterContext {
  sizes: SplitterSize[];
  collapsed: boolean[];
  collapse: (index: number) => void;
  expand: (index: number) => void;
  toggle: (index: number) => void;
  reset: () => void;
}

export const SplitterContext = createContext<ISplitterContext | null>(null);

export const useSplitter = () => {
  const context = useContext(SplitterContext);

  if (!context) throw new Error("useSplitter must be used within a Splitter");

  return context;
};
