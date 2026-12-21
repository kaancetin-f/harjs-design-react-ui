"use client";

import { Button, Tooltip } from "@/lib/ui";

export function TooltipBasic() {
  return (
    <Tooltip text="This is a tooltip">
      <Button variant="outlined" color="primary">
        Hover me
      </Button>
    </Tooltip>
  );
}
