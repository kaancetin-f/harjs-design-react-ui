"use client";

import { Timeline } from "@/lib/ui";

const EVENTS = [
  { id: 1, from: "customer", title: "Customer wrote", text: "The invoice total looks wrong." },
  { id: 2, from: "support", title: "Support replied", text: "We are checking it now." },
  { id: 3, from: "support", title: "Support sent a file", text: "invoice-corrected.pdf" },
  { id: 4, from: "customer", title: "Customer closed the ticket", text: "Thanks, that is right." },
];

export function TimelineItemSide() {
  return (
    <Timeline config={{ side: "alternate" }}>
      {EVENTS.map((event) => (
        <Timeline.Item
          key={event.id}
          title={event.title}
          description={event.text}
          color={event.from === "customer" ? "gray" : "primary"}
          config={{ side: event.from === "customer" ? "start" : "end" }}
        />
      ))}
    </Timeline>
  );
}
