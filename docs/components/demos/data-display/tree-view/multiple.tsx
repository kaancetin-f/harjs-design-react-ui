"use client";

import { useState } from "react";
import { Avatar, TreeView } from "@/lib/ui";
import type { Item } from "./types";

const teams: Item[] = [
  {
    id: "mobile",
    title: "Mobile team",
    subitems: [
      { id: "elif", title: "Elif Demir" },
      { id: "mert", title: "Mert Arslan" },
      { id: "deniz", title: "Deniz Kaya" },
    ],
  },
  {
    id: "support",
    title: "Support team",
    subitems: [
      { id: "ada", title: "Ada Yıldız" },
      { id: "can", title: "Can Aydın" },
    ],
  },
];

export function TreeViewMultiple() {
  const [value, setValue] = useState<(string | number)[]>(["elif", "deniz"]);

  return (
    <TreeView
      multiple
      size="lg"
      data={teams}
      itemKey={(item) => item.id}
      renderItem={(item, { group }) => (
        <>
          {group ? null : <Avatar size="sm" name={item.title} aria-hidden />}
          {item.title}
        </>
      )}
      defaultExpanded
      value={value}
      onChange={setValue}
      config={{ title: `Invite to meeting (${value.length})`, locale: "en" }}
    />
  );
}
