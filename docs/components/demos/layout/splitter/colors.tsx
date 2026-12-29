"use client";

import { Splitter } from "@/lib/ui";
import { Pane } from "./pane";

const COLORS = ["primary", "gray", "red", "green", "blue", "purple"] as const;

export function SplitterColors() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 16, width: "100%" }}>
      {COLORS.map((color) => (
        <Splitter key={color} color={color} style={{ height: 120 }} config={{ locale: "en" }}>
          <Splitter.Panel>
            <Pane>{color}</Pane>
          </Splitter.Panel>
          <Splitter.Panel>
            <Pane>B</Pane>
          </Splitter.Panel>
        </Splitter>
      ))}
    </div>
  );
}
