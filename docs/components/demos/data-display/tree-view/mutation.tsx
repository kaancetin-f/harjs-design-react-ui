"use client";

import { useRef, useState } from "react";
import { Button, Icon, TreeView } from "@/lib/ui";
import type { Item } from "./types";

const initialPlan: Item[] = [
  {
    id: "launch",
    title: "Launch day",
    subitems: [
      { id: "press", title: "Write the press release" },
      { id: "demo", title: "Record a demo" },
    ],
  },
  { id: "party", title: "Team party", subitems: [{ id: "venue", title: "Book a venue" }] },
];

const removeFrom = (items: Item[], id: string): Item[] =>
  items
    .filter((item) => item.id !== id)
    .map((item) => (item.subitems ? { ...item, subitems: removeFrom(item.subitems, id) } : item));

export function TreeViewMutation() {
  const [plan, setPlan] = useState(initialPlan);
  const [expanded, setExpanded] = useState<(string | number)[]>(["launch"]);
  const count = useRef(0);

  const handleAdd = (id: string) => {
    count.current += 1;
    const task = { id: `task-${count.current}`, title: `New task ${count.current}` };

    setPlan((previous) =>
      previous.map((item) => (item.id === id ? { ...item, subitems: [...(item.subitems ?? []), task] } : item)),
    );
    setExpanded((previous) => [...new Set([...previous, id])]);
  };

  return (
    <TreeView
      data={plan}
      itemKey={(item) => item.id}
      renderItem={(item, { group }) => (
        <>
          <span style={{ flex: 1 }}>{item.title}</span>
          {group ? (
            <Button
              variant="borderless"
              color="gray"
              size="xs"
              shape="square"
              icon={{ element: <Icon icon="Add" /> }}
              aria-label={`Add a task to ${item.title}`}
              onClick={() => handleAdd(item.id)}
            />
          ) : null}
          <Button
            variant="borderless"
            color="red"
            size="xs"
            shape="square"
            icon={{ element: <Icon icon="Trash" /> }}
            aria-label={`Delete ${item.title}`}
            onClick={() => setPlan((previous) => removeFrom(previous, item.id))}
          />
        </>
      )}
      expanded={expanded}
      onExpand={setExpanded}
      config={{ title: "Plan", texts: { groupEmpty: "No tasks yet." }, locale: "en" }}
    />
  );
}
