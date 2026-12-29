"use client";

import { useState } from "react";
import { Button, GridSystem, Rating } from "@/lib/ui";

const { Flex } = GridSystem;

export function RatingControlled() {
  const [value, setValue] = useState(3);

  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-16)">
      <Rating value={value} onChange={setValue} config={{ locale: "en" }} />
      <Button size="sm" variant="outlined" color="gray" onClick={() => setValue(5)}>
        Set to 5
      </Button>
      <Button size="sm" variant="borderless" color="gray" onClick={() => setValue(0)}>
        Reset
      </Button>
    </Flex>
  );
}
