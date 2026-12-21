"use client";

import { Accordion } from "@/lib/ui";

const ITEMS = [
  {
    key: "shipping",
    title: "Shipping",
    content: "Orders ship within two business days.",
  },
  {
    key: "returns",
    title: "Returns",
    content: "Return any item within 30 days of delivery.",
  },
  {
    key: "support",
    title: "Support",
    content: "Reach the team from the help center at any time.",
  },
];

export function AccordionBasic() {
  return (
    <Accordion
      items={ITEMS}
      defaultValue={["shipping"]}
      style={{ width: "100%", maxWidth: 480 }}
    />
  );
}
