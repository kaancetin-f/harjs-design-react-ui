"use client";

import { useState } from "react";
import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const categories: Item[] = [
  {
    id: "electronics",
    title: "Electronics",
    subitems: [
      { id: "phones", title: "Phones" },
      { id: "laptops", title: "Laptops" },
    ],
  },
  {
    id: "home",
    title: "Home & living",
    subitems: [
      { id: "kitchen", title: "Kitchen" },
      { id: "lighting", title: "Lighting" },
    ],
  },
];

export function TreeViewExpandOn() {
  const [category, setCategory] = useState("Electronics");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
      <TreeView
        data={categories}
        itemKey={(item) => item.id}
        renderItem={(item) => item.title}
        defaultValue="electronics"
        onChange={(_, item) => setCategory(item.title)}
        config={{ title: "Categories", expandOn: "icon", locale: "en" }}
      />
      <div>Showing products in {category}</div>
    </div>
  );
}
