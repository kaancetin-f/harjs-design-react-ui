"use client";

import { useState } from "react";
import { Button, TreeView } from "@/lib/ui";
import type { Item } from "./types";

const regions: Item[] = [
  {
    id: "istanbul",
    title: "İstanbul",
    subitems: [
      { id: "kadikoy", title: "Kadıköy" },
      { id: "besiktas", title: "Beşiktaş" },
    ],
  },
  {
    id: "ankara",
    title: "Ankara",
    subitems: [
      { id: "cankaya", title: "Çankaya" },
      { id: "kecioren", title: "Keçiören" },
    ],
  },
];

export function TreeViewControlled() {
  const [expanded, setExpanded] = useState<(string | number)[]>([]);
  const [value, setValue] = useState<string | number | null>(null);

  const handleShow = () => {
    setExpanded(["ankara"]);
    setValue("cankaya");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: "100%" }}>
      <Button variant="outlined" color="gray" size="sm" onClick={handleShow}>
        Go to Çankaya
      </Button>
      <TreeView
        data={regions}
        itemKey={(item) => item.id}
        renderItem={(item) => item.title}
        expanded={expanded}
        onExpand={setExpanded}
        value={value}
        onChange={setValue}
        config={{ locale: "en" }}
      />
      <div>Selected: {value ?? "none"}</div>
    </div>
  );
}
