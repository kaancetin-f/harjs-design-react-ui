"use client";

import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const SIZES = ["xs", "sm", "md", "lg"] as const;

const menu: Item[] = [
  {
    id: "hot",
    title: "Hot drinks",
    subitems: [
      { id: "espresso", title: "Espresso" },
      { id: "tea", title: "Black tea" },
    ],
  },
  { id: "cold", title: "Cold drinks", subitems: [{ id: "lemonade", title: "Lemonade" }] },
  { id: "desserts", title: "Desserts" },
];

export function TreeViewSizes() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 32, width: "100%" }}>
      {SIZES.map((size) => (
        <TreeView
          key={size}
          size={size}
          data={menu}
          itemKey={(item) => item.id}
          renderItem={(item) => item.title}
          defaultExpanded={["hot"]}
          config={{ title: size, locale: "en" }}
        />
      ))}
    </div>
  );
}
