"use client";

import { useState } from "react";
import { Button, Splitter } from "@/lib/ui";
import { Pane } from "./pane";

const MAX_PANELS = 5;

export function SplitterDynamic() {
  const [panels, setPanels] = useState([1, 2]);

  const handleAdd = () => setPanels((previous) => [...previous, Math.max(...previous) + 1]);
  const handleRemove = (panel: number) => setPanels((previous) => previous.filter((item) => item !== panel));

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: "100%" }}>
      <Button variant="outlined" color="gray" size="sm" disabled={panels.length === MAX_PANELS} onClick={handleAdd}>
        Add panel
      </Button>
      <Splitter style={{ height: 240 }} config={{ locale: "en" }}>
        {panels.map((panel) => (
          <Splitter.Panel key={panel} config={{ minSize: 10 }}>
            <Pane>
              <Button
                variant="borderless"
                color="gray"
                size="sm"
                disabled={panels.length === 1}
                onClick={() => handleRemove(panel)}
              >
                Remove {panel}
              </Button>
            </Pane>
          </Splitter.Panel>
        ))}
      </Splitter>
    </div>
  );
}
