'use client';

import { Button, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

export function ButtonGroupVariants() {
  return (
    <Flex flexDirection="column" alignItems="flex-start" gap="var(--space-16)">
      <Button.Group variant="filled" color="primary">
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </Button.Group>
      <Button.Group variant="outlined" color="primary" size="sm">
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </Button.Group>
    </Flex>
  );
}
