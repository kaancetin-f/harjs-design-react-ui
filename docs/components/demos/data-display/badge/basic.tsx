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

export function BadgeBasic() {
  return (
    <Flex flexWrap="wrap" alignItems="flex-end" gap="var(--space-24)">
      <DemoItem label="Count">
        <Badge count={5}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="Zero hidden">
        <Badge count={0}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="showZero">
        <Badge count={0} config={{ showZero: true }}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="99">
        <Badge count={99}>
          <Host />
        </Badge>
      </DemoItem>
      <DemoItem label="Over 99">
        <Badge count={100}>
          <Host />
        </Badge>
      </DemoItem>
    </Flex>
  );
}
