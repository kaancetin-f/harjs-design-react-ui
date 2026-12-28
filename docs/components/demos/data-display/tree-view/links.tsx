"use client";

import { TreeView } from "@/lib/ui";

type Page = { id: string; title: string; href?: string; subitems?: Page[] };

const tasks: Page[] = [
  {
    id: "ask",
    title: "Ask the user something",
    subitems: [
      { id: "input", title: "Input", href: "/docs/components/form/input" },
      { id: "date-picker", title: "Date Picker", href: "/docs/components/form/date-picker" },
      { id: "upload", title: "Upload", href: "/docs/components/form/upload" },
    ],
  },
  {
    id: "tell",
    title: "Tell the user something",
    subitems: [
      { id: "alert", title: "Alert", href: "/docs/components/feedback/alert" },
      { id: "notification", title: "Notification", href: "/docs/components/feedback/notification" },
    ],
  },
];

export function TreeViewLinks() {
  return (
    <TreeView
      data={tasks}
      itemKey={(item) => item.id}
      renderItem={(item) =>
        item.href ? (
          <a href={item.href} target="_blank" rel="noreferrer" tabIndex={-1}>
            {item.title}
          </a>
        ) : (
          item.title
        )
      }
      defaultExpanded
      config={{ title: "Which component do I need?", locale: "en" }}
    />
  );
}
