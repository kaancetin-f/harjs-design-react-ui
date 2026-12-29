"use client";

import { useState } from "react";
import { Chip, TreeView } from "@/lib/ui";

type Permission = { id: string; title: string; required?: boolean; subitems?: Permission[] };

const permissions: Permission[] = [
  {
    id: "orders",
    title: "Orders",
    subitems: [
      { id: "orders.view", title: "View orders", required: true },
      { id: "orders.edit", title: "Edit orders" },
      { id: "orders.refund", title: "Refund payments" },
    ],
  },
  {
    id: "reports",
    title: "Reports",
    subitems: [
      { id: "reports.view", title: "View reports" },
      { id: "reports.export", title: "Export reports" },
    ],
  },
  { id: "users", title: "Manage users" },
];

export function TreeViewCheckbox() {
  const [value, setValue] = useState<(string | number)[]>(["orders.view", "reports.view"]);

  return (
    <TreeView
      multiple
      data={permissions}
      itemKey={(item) => item.id}
      renderItem={(item, { group, selectedCount, totalCount }) => (
        <>
          <span style={{ flex: 1 }}>{item.title}</span>
          {item.required ? <Chip size="xs" color="gray" text="Required" /> : null}
          {group ? <Chip size="xs" color="gray" text={`${selectedCount}/${totalCount}`} /> : null}
        </>
      )}
      itemDisabled={(item) => Boolean(item.required)}
      defaultExpanded
      value={value}
      onChange={setValue}
      config={{ checkbox: true, search: true, expandAll: true, title: "Role permissions", locale: "en" }}
    />
  );
}
