"use client";

import { TreeView } from "@/lib/ui";
import type { Item } from "./types";

const departments: Item[] = [
  {
    id: "engineering",
    title: "Engineering",
    subitems: [
      { id: "frontend", title: "Frontend" },
      { id: "backend", title: "Backend" },
      {
        id: "platform",
        title: "Platform",
        subitems: [
          { id: "security", title: "Security" },
          { id: "infrastructure", title: "Infrastructure" },
        ],
      },
    ],
  },
  {
    id: "design",
    title: "Design",
    subitems: [
      { id: "product-design", title: "Product design" },
      { id: "research", title: "Research" },
    ],
  },
  { id: "finance", title: "Finance" },
  { id: "people", title: "People" },
];

export function TreeViewBasic() {
  return (
    <TreeView
      data={departments}
      itemKey={(item) => item.id}
      renderItem={(item) => item.title}
      defaultExpanded={["engineering"]}
      defaultValue="frontend"
      config={{ title: "Departments", locale: "en" }}
    />
  );
}
