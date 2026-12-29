"use client";

import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const COLORS = ["primary", "gray", "red", "green", "blue", "purple"] as const;

const seasons: Item[] = [
  { id: "spring", title: "Spring", subitems: [{ id: "april", title: "April" }] },
  { id: "summer", title: "Summer", subitems: [{ id: "july", title: "July" }] },
  { id: "all-year", title: "All year" },
];

export function TreeViewColors() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {COLORS.map((color) => (
        <TreeView
          key={color}
          color={color}
          size="sm"
          data={seasons}
          itemKey={(item) => item.id}
          renderItem={(item) => item.title}
          defaultValue="summer"
          config={{ title: color, locale: "en" }}
        />
      ))}
    </div>
  );
}
