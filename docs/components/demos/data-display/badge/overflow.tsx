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

export function BadgeOverflow() {
  return (
    <Flex flexWrap="wrap" alignItems="flex-end" gap="var(--space-24)">
      <DemoItem label="99">
        <Badge count={99}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="100 → 99+">
        <Badge count={100}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="overflowCount 10">
        <Badge count={99} config={{ overflowCount: 10 }}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="overflowCount 999">
        <Badge count={1000} config={{ overflowCount: 999 }}>
          <Host />
        </Badge>
      </DemoItem>
    </Flex>
  );
}
