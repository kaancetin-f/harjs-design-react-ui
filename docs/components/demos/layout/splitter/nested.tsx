"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterNested() {
  return (
    <Splitter style={{ height: 320 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: 40, minSize: 15 }}>
        <Pane>A</Pane>
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 15 }}>
        <Splitter orientation="vertical" variant="borderless" config={{ locale: "en" }}>
          <Splitter.Panel config={{ minSize: 15 }}>
            <Pane>B1</Pane>
          </Splitter.Panel>
          <Splitter.Panel config={{ minSize: 15 }}>
            <Pane>B2</Pane>
          </Splitter.Panel>
        </Splitter>
      </Splitter.Panel>
    </Splitter>
  );
}
