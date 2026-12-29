"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterUnits() {
  return (
    <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: "200px", minSize: "120px", maxSize: "20rem" }}>
        <Pane>Keeps its width</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>Takes the rest</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
