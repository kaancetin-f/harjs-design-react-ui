"use client";

import { Button, Icon, Menu, Splitter, useSplitter } from "@/lib/ui";
import { Pane } from "./pane";

const menu = [
  { key: "home", render: "Home", icon: <Icon icon="Front" size={16} /> },
  { key: "team", render: "Team", icon: <Icon icon="UsersThree" size={16} /> },
  { key: "calendar", render: "Calendar", icon: <Icon icon="Calendar" size={16} /> },
];

function Sidebar() {
  const { collapsed } = useSplitter();

  if (!collapsed[0]) return <Menu data={menu} />;

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 24, paddingBlock: 20 }}>
      {menu.map((item) => (
        <span key={item.key} role="img" aria-label={item.render}>
          {item.icon}
        </span>
      ))}
    </div>
  );
}

function ToggleButton() {
  const { collapsed, toggle } = useSplitter();

  return (
    <Button variant="outlined" color="gray" size="sm" onClick={() => toggle(0)}>
      {collapsed[0] ? "Open sidebar" : "Close sidebar"}
    </Button>
  );
}

export function SplitterCollapsible() {
  return (
    <Splitter style={{ height: 280 }} config={{ locale: "en" }}>
      <Splitter.Panel config={{ defaultSize: "220px", minSize: "160px", collapsible: true, collapsedSize: "56px" }}>
        <Sidebar />
      </Splitter.Panel>
      <Splitter.Panel config={{ minSize: 30 }}>
        <Pane>
          <ToggleButton />
        </Pane>
      </Splitter.Panel>
    </Splitter>
  );
}
