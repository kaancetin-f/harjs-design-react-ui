"use client";

import { LayoutDemoFrame, LayoutShell } from "@/components/demos/layout/layout/shell";
import { Menu } from "@/lib/ui";
import { SessionStorage } from "../../../../../src/libs/infrastructure/shared/Enums";
import { layoutDemoMenuData } from "./shell";

if (typeof window !== "undefined") {
  sessionStorage.setItem(SessionStorage.SelectedMenuItem, "dashboard");
}

export function LayoutSelectedColors() {
  return (
    <LayoutDemoFrame>
      <LayoutShell
        theme={{
          sider: {
            background: "var(--color-background-default)",
            borderColor: "light-dark(var(--gray-200), var(--gray-800))",
          },
        }}
        menu={
          <Menu
            data={layoutDemoMenuData}
            theme={{
              selected: {
                color: "light-dark(var(--blue-700), var(--blue-300))",
                backgroundColor: "var(--blue-600)",
                ringColor: "color-mix(in srgb, var(--blue-600) 25%, transparent)",
              },
            }}
          />
        }
      />
    </LayoutDemoFrame>
  );
}
