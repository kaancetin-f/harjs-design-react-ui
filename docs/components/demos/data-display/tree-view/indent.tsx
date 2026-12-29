"use client";

import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const LAYOUTS = [
  { title: "guide: false", guide: false },
  { title: "indent: false", indent: false },
];

const chapters: Item[] = [
  {
    id: "1",
    title: "1. Getting ready",
    subitems: [
      { id: "1.1", title: "1.1 Tools" },
      { id: "1.2", title: "1.2 Ingredients", subitems: [{ id: "1.2.1", title: "1.2.1 Choosing flour" }] },
    ],
  },
  { id: "2", title: "2. Baking bread", subitems: [{ id: "2.1", title: "2.1 Kneading" }] },
];

export function TreeViewIndent() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {LAYOUTS.map((layout) => (
        <TreeView
          key={layout.title}
          data={chapters}
          itemKey={(item) => item.id}
          renderItem={(item) => item.title}
          defaultExpanded
          config={{ ...layout, animation: false, locale: "en" }}
        />
      ))}
    </div>
  );
}
