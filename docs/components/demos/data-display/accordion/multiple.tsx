"use client";

import { Accordion } from "@/lib/ui";

const ITEMS = [
  { key: "a", title: "Account", content: "Name, email and password." },
  {
    key: "b",
    title: "Notifications",
    content: "Choose which updates you receive.",
  },
  {
    key: "c",
    title: "Billing",
    content: "Only owners can change billing.",
    disabled: true,
  },
];

export function AccordionMultiple() {
  return (
    <Accordion
      items={ITEMS}
      multiple
      defaultValue={["a", "b"]}
      style={{ width: "100%", maxWidth: 480 }}
    />
  );
}
