"use client";

import { Button, EmptyState } from "@/lib/ui";

export function EmptyStateSearch() {
  return (
    <EmptyState
      illustration="search"
      title="No results found"
      description="Try a different keyword or clear the filters."
      action={
        <Button size="sm" variant="outlined" color="gray">
          Clear filters
        </Button>
      }
    />
  );
}
