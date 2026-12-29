"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterDisabled() {
  return (
    <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: 25, resizable: false }}>
        <Pane>Fixed</Pane>
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 20 }}>
        <Pane>B</Pane>
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 20 }}>
        <Pane>C</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
