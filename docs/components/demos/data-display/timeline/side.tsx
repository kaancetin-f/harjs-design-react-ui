"use client";

import { useState } from "react";
import { SegmentedControl, Timeline } from "@/lib/ui";

const SIDES = [
  { value: "end", label: "End" },
  { value: "start", label: "Start" },
];

export function TimelineSide() {
  const [side, setSide] = useState<string>("start");

  return (
    <div style={{ display: "grid", gap: 24, width: "100%" }}>
      <SegmentedControl aria-label="Content side" options={SIDES} value={side} onChange={setSide} style={{ maxWidth: 240 }} />
      <Timeline config={{ side: side === "start" ? "start" : "end" }}>
        <Timeline.Item opposite="09:00" title="Doors open" description="Coffee in the lobby" />
        <Timeline.Item opposite="10:00" title="Opening talk" description="Main stage" />
        <Timeline.Item opposite="12:30" title="Lunch" description="Second floor" />
      </Timeline>
    </div>
  );
}
