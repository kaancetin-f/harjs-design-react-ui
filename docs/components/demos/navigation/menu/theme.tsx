"use client";

import { Menu } from "@/lib/ui";
import { MenuPreview, menuDemoData } from "./basic";

export function MenuTheme() {
  return (
    <MenuPreview>
      <Menu
        data={menuDemoData}
        theme={{
          textColor: "light-dark(var(--cyan-700), var(--cyan-300))",
          iconColor: "var(--cyan-600)",
          hover: {
            backgroundColor: "color-mix(in srgb, var(--cyan-500) 12%, transparent)",
            textColor: "light-dark(var(--cyan-800), var(--cyan-200))",
          },
          selected: {
            color: "var(--white)",
            backgroundColor: "var(--cyan-500)",
            ringColor: "color-mix(in srgb, var(--cyan-500) 35%, transparent)",
          },
        }}
      />
    </MenuPreview>
  );
}
