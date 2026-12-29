"use client";

import { useState } from "react";
import { Splitter, Switch } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterConditional() {
  const [left, setLeft] = useState(true);
  const [right, setRight] = useState(true);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: "100%" }}>
      <div style={{ display: "flex", gap: 24 }}>
        <Switch label="Left panel" checked={left} onChange={(event) => setLeft(event.target.checked)} />
        <Switch label="Right panel" checked={right} onChange={(event) => setRight(event.target.checked)} />
      </div>
      <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
        {left && (
          <Splitter.Panel config={{ defaultSize: 25, minSize: 15 }}>
            <Pane>Left</Pane>
          </Splitter.Panel>
        )}
        <Splitter.Panel config={{ minSize: 30 }}>
          <Pane>Center</Pane>
        </Splitter.Panel>
        {right && (
          <Splitter.Panel config={{ defaultSize: 25, minSize: 15 }}>
            <Pane>Right</Pane>
          </Splitter.Panel>
        )}
      </Splitter>
    </div>
  );
}
