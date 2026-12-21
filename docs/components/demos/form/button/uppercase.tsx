'use client';

import { Button, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

export function ButtonUpperCase() {
  return (
    <Flex flexWrap="wrap" alignItems="center" gap="var(--space-12)">
      <Button color="primary">normal case</Button>
      <Button color="primary" upperCase>
        upper case
      </Button>
      <Button variant="outlined" color="primary" upperCase>
        save changes
      </Button>
    </Flex>
  );
}
