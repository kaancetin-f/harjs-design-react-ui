"use client";

import { Button, EmptyState } from "@/lib/ui";

export function EmptyStateBasic() {
  return (
    <EmptyState
      illustration="inbox"
      title="No records yet"
      description="Records you create will appear here."
      action={<Button size="sm">Create record</Button>}
    />
  );
}
