"use client";

import { Chip, TreeView } from "@/lib/ui";

type Room = { id: string; title: string; full?: boolean; subitems?: Room[] };

const rooms: Room[] = [
  {
    id: "floor-1",
    title: "Floor 1",
    subitems: [
      { id: "101", title: "Room 101" },
      { id: "102", title: "Room 102", full: true },
      { id: "103", title: "Room 103" },
    ],
  },
  {
    id: "floor-2",
    title: "Floor 2",
    full: true,
    subitems: [
      { id: "201", title: "Room 201" },
      { id: "202", title: "Room 202" },
    ],
  },
];

export function TreeViewDisabled() {
  return (
    <TreeView
      data={rooms}
      itemKey={(item) => item.id}
      renderItem={(item) => (
        <>
          {item.title}
          {item.full ? <Chip size="xs" color="red" text="Fully booked" /> : null}
        </>
      )}
      itemDisabled={(item) => Boolean(item.full)}
      defaultExpanded
      config={{ title: "Meeting rooms", locale: "en" }}
    />
  );
}
