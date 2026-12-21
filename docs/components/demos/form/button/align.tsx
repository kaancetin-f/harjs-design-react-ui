"use client";

import { Button, GridSystem, Icon } from "@/lib/ui";

const { Flex } = GridSystem;

export function ButtonAlign() {
  return (
    <Flex flexDirection="column" gap="var(--space-12)" width="100%">
      <Button color="primary" fullWidth align="left" icon={{ element: <Icon icon="ArrowLeft" />, position: "start" }}>
        Left
      </Button>
      <Button color="primary" fullWidth align="center" icon={{ element: <Icon icon="ArrowLeft" />, position: "start" }}>
        Center
      </Button>
      <Button color="primary" fullWidth align="right" icon={{ element: <Icon icon="ArrowLeft" />, position: "start" }}>
        Right
      </Button>
      <Button
        variant="outlined"
        color="primary"
        fullWidth
        align="left"
        icon={{ element: <Icon icon="ArrowRight" />, position: "end" }}
      >
        Icon at the end
      </Button>
    </Flex>
  );
}
