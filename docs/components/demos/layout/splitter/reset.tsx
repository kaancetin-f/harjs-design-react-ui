"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterReset() {
  return (
    <Splitter style={{ height: 240 }} config={{ resetOnDoubleClick: true, locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: 35 }}>
        <Pane>Starts at 35%</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>B</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
