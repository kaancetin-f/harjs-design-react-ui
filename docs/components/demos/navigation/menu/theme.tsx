"use client";

import { Menu } from "@/lib/ui";
import { MenuPreview, menuDemoData } from "./basic";

export function MenuTheme() {
  return (
    <MenuPreview>
      <Menu
        data={menuDemoData}
        theme={{
          textColor: "var(--color-cyan-700)",
          iconColor: "var(--color-cyan-600)",
          hover: {
            backgroundColor: "color-mix(in srgb, var(--color-cyan-500) 12%, transparent)",
            textColor: "var(--color-cyan-800)",
          },
          selected: {
            color: "var(--white-alpha-100)",
            backgroundColor: "var(--color-cyan-500)",
            ringColor: "color-mix(in srgb, var(--color-cyan-500) 35%, transparent)",
          },
        }}
      />
    </MenuPreview>
  );
}
