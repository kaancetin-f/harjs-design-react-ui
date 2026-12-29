"use client";

import { Icon, TreeView } from "@/lib/ui";

type Media = { id: string; title: string; kind?: "FileImage" | "FileAudio" | "FileVideo"; subitems?: Media[] };

const library: Media[] = [
  {
    id: "holiday",
    title: "Summer holiday",
    subitems: [
      { id: "beach", title: "Beach at sunset", kind: "FileImage" },
      { id: "waves", title: "Sound of the waves", kind: "FileAudio" },
      { id: "diving", title: "First dive", kind: "FileVideo" },
    ],
  },
  { id: "birthday", title: "Birthday", subitems: [{ id: "cake", title: "Cutting the cake", kind: "FileVideo" }] },
];

export function TreeViewIcons() {
  return (
    <TreeView
      data={library}
      itemKey={(item) => item.id}
      renderItem={(item) => (
        <>
          <Icon icon={item.kind ?? "CameraReels"} />
          {item.title}
        </>
      )}
      defaultExpanded={["holiday"]}
      config={{
        title: "Albums",
        icons: { expand: <Icon icon="Add" />, collapse: <Icon icon="Dash" /> },
        locale: "en",
      }}
    />
  );
}
