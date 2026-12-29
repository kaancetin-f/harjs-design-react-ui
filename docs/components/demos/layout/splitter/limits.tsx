"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterLimits() {
  return (
    <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: 30, minSize: 20, maxSize: 60 }}>
        <Pane>20% – 60%</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>At least 40%</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
