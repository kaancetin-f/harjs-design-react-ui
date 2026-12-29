"use client";

import { useState } from "react";
import { Button, Splitter } from "@/lib/ui";
import type { SplitterSize } from "@/lib/ui";
import { Pane } from "./pane";

export function SplitterControlled() {
  const [sizes, setSizes] = useState<SplitterSize[]>([50, 50]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: "100%" }}>
      <Button.Group>
        <Button variant="outlined" color="gray" size="sm" onClick={() => setSizes([30, 70])}>
          30 / 70
        </Button>
        <Button variant="outlined" color="gray" size="sm" onClick={() => setSizes([50, 50])}>
          50 / 50
        </Button>
      </Button.Group>
      <Splitter sizes={sizes} onResize={setSizes} style={{ height: 240 }} config={{ locale: "en" }}>
        <Splitter.Panel config={{ minSize: 10 }}>
          <Pane>{sizes[0]}%</Pane>
        </Splitter.Panel>
        <Splitter.Panel config={{ minSize: 10 }}>
          <Pane>{sizes[1]}%</Pane>
        </Splitter.Panel>
      </Splitter>
    </div>
  );
}
