"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterBasic() {
  return (
    <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
      <Splitter.Panel>
        <Pane>A</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>B</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
