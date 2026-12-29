"use client";

import { TreeView } from "@/lib/ui";

type Lesson = { id: string; title: string; minutes?: number; subitems?: Lesson[] };

const course: Lesson[] = [
  {
    id: "week-1",
    title: "Week 1: Basics",
    subitems: [
      { id: "camera", title: "Know your camera", minutes: 12 },
      { id: "light", title: "Working with light", minutes: 18 },
    ],
  },
  {
    id: "week-2",
    title: "Week 2: Composition",
    subitems: [
      { id: "thirds", title: "Rule of thirds", minutes: 9 },
      { id: "portrait", title: "Portraits", minutes: 21 },
    ],
  },
  { id: "week-3", title: "Week 3: Editing", subitems: [{ id: "color", title: "Color correction", minutes: 25 }] },
];

export function TreeViewExpandAll() {
  return (
    <TreeView
      data={course}
      itemKey={(item) => item.id}
      renderItem={(item) => (
        <>
          <span style={{ flex: 1 }}>{item.title}</span>
          {item.minutes ? <span style={{ color: "var(--color-text-secondary)" }}>{item.minutes} min</span> : null}
        </>
      )}
      config={{
        title: "Photography course",
        expandAll: { variant: "outlined", color: "gray" },
        texts: { expandAll: "Show all lessons", collapseAll: "Hide lessons" },
        locale: "en",
      }}
    />
  );
}
