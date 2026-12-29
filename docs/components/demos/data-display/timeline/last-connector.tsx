"use client";

import { useState } from "react";
import { Button, Timeline } from "@/lib/ui";

const LOGS = ["Build finished", "Tests passed", "Image pushed", "Deploy started", "Health check passed", "Deploy finished"];
const STEP = 2;

export function TimelineLastConnector() {
  const [count, setCount] = useState(STEP);
  const hasMore = count < LOGS.length;

  return (
    <div style={{ width: "100%" }}>
      <Timeline size="sm" config={{ connector: { last: hasMore } }}>
        {LOGS.slice(0, count).map((log) => (
          <Timeline.Item key={log} title={log} />
        ))}
      </Timeline>
      {hasMore && (
        <Button size="sm" variant="outlined" color="gray" onClick={() => setCount(count + STEP)}>
          Show more
        </Button>
      )}
    </div>
  );
}
