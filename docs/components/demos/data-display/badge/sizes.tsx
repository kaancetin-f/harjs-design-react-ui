'use client';

import { Badge, GridSystem } from '@/lib/ui';
import { DemoItem } from '@/components/ds/demo-item';

const { Flex } = GridSystem;

function Host() {
  return (
    <span
      style={{
        display: 'block',
        width: 40,
        height: 40,
        borderRadius: 'var(--radius-8)',
        background: 'light-dark(var(--gray-200), var(--gray-800))',
      }}
    />
  );
}

export function BadgeSizes() {
  return (
    <Flex flexWrap="wrap" alignItems="flex-end" gap="var(--space-24)">
      <DemoItem label="sm">
        <Badge count={5} size="sm">
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="md">
        <Badge count={5} size="md">
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="lg">
        <Badge count={5} size="lg">
          <Host />
        </Badge>
      </DemoItem>
    </Flex>
  );
}
