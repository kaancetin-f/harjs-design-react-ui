"use client";

import { Icon, Splitter } from "@/lib/ui";
import { Pane } from "./pane";

const HANDLES = [
  { title: "Line only", handle: { grip: false } },
  { title: "Grip only", handle: { line: false } },
  { title: "Custom icon", handle: { grip: <Icon icon="DotsThree" size={16} style={{ rotate: "90deg" }} /> } },
];

export function SplitterHandle() {
  return (
    <div style={{ display: "grid", gap: 16, width: "100%" }}>
      {HANDLES.map(({ title, handle }) => (
        <Splitter key={title} style={{ height: 120 }} config={{ handle, locale: "en" }}>
          <Splitter.Panel>
            <Pane>{title}</Pane>
          </Splitter.Panel>
          <Splitter.Panel>
            <Pane>B</Pane>
          </Splitter.Panel>
        </Splitter>
      ))}
    </div>
  );
}
