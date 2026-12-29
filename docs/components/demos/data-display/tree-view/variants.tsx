"use client";

import { Icon, TreeView } from "@/lib/ui";
import type { Item } from "./types";

const VARIANTS = ["surface", "filled"] as const;

const mailboxes: Item[] = [
  {
    id: "inbox",
    title: "Inbox",
    subitems: [
      { id: "invoices", title: "Invoices" },
      { id: "travel", title: "Travel" },
    ],
  },
  { id: "drafts", title: "Drafts" },
  { id: "sent", title: "Sent" },
];

export function TreeViewVariants() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {VARIANTS.map((variant) => (
        <TreeView
          key={variant}
          variant={variant}
          data={mailboxes}
          itemKey={(item) => item.id}
          renderItem={(item) => (
            <>
              <Icon icon="Envelope" />
              {item.title}
            </>
          )}
          defaultExpanded
          defaultValue="invoices"
          config={{ title: variant, locale: "en" }}
        />
      ))}
    </div>
  );
}
