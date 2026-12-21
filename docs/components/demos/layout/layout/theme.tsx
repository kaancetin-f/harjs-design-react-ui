"use client";

import { LayoutDemoFrame, LayoutShell, layoutDemoMenuData } from "@/components/demos/layout/layout/shell";
import { Menu } from "@/lib/ui";

export function LayoutTheme() {
  return (
    <LayoutDemoFrame>
      <LayoutShell
        theme={{
          common: {
            background: "var(--primary-50)",
          },
          sider: {
            background: "var(--gray-800)",
            borderColor: "var(--gray-700)",
            textColor: "var(--gray-50)",
            lockButton: {
              background: "var(--gray-700)",
              color: "var(--gray-300)",
              shadow: "0 8px 24px -14px color-mix(in srgb, var(--black) 45%, transparent)",
            },
          },
          header: {
            background: "var(--white)",
            textColor: "var(--gray-900)",
          },
          content: {
            background: "var(--gray-50)",
          },
          footer: {
            background: "var(--white)",
            textColor: "var(--gray-500)",
          },
        }}
        menu={
          <Menu
            data={layoutDemoMenuData}
            theme={{
              selected: {
                color: "var(--white)",
                backgroundColor: "var(--primary-600)",
                ringColor: "color-mix(in srgb, var(--primary-600) 35%, transparent)",
              },
            }}
          />
        }
      />
    </LayoutDemoFrame>
  );
}
