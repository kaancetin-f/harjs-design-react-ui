"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterVertical() {
  return (
    <Splitter orientation="vertical" style={{ height: 280 }} config={{ locale: "en" }}>
      <Splitter.Panel>
        <Pane>A</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>B</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
