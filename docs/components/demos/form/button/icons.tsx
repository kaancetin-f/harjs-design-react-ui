"use client";

import { Button, GridSystem, Icon } from "@/lib/ui";

const { Flex } = GridSystem;

export function ButtonIcons() {
  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-12)">
      <Button color="primary" icon={{ element: <Icon icon="ArrowLeft" />, position: "start" }}>
        Back
      </Button>
      <Button variant="outlined" color="primary" icon={{ element: <Icon icon="ArrowRight" />, position: "end" }}>
        Next
      </Button>
      <Button
        variant="outlined"
        color="gray"
        icon={{ element: <Icon icon="ArrowLeft" /> }}
        config={{ endIcon: <Icon icon="ArrowRight" /> }}
      >
        Both
      </Button>
      <Button color="primary" shape="square" aria-label="Add" icon={{ element: <Icon icon="Add" /> }} />
    </Flex>
  );
}
