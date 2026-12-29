"use client";

import { useEffect, useState } from "react";
import { Splitter } from "@/lib/ui";
import type { SplitterSize } from "@/lib/ui";
import { Pane } from "./pane";

const STORAGE_KEY = "docs-splitter-sizes";

export function SplitterStorage() {
  const [sizes, setSizes] = useState<SplitterSize[]>([30, 70]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setSizes(JSON.parse(stored));
  }, []);

  return (
    <Splitter
      sizes={sizes}
      onResize={setSizes}
      onResizeEnd={(next) => localStorage.setItem(STORAGE_KEY, JSON.stringify(next))}
      style={{ height: 240 }}
      config={{ locale: "en" }}
    >
      <Splitter.Panel>
        <Pane>Resize, then reload the page</Pane>
      </Splitter.Panel>
      <Splitter.Panel>
        <Pane>B</Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
