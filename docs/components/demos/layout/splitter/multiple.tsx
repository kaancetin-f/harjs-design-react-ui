"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterMultiple() {
  return (
    <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: 25, minSize: 10 }}>
        <Pane>A</Pane>
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 10 }}>
        <Pane>B</Pane>
      </Splitter.Panel>
      <Splitter.Panel config={{ defaultSize: 25, minSize: 10 }}>
        <Pane>C</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
