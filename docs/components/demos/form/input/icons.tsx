'use client';

import { Icon, Input, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

export function InputIcons() {
  return (
    <Flex flexDirection="column" gap="var(--space-16)" width="100%">
      <Input placeholder="Search">
        <Input.Icon position="start">
          <Icon icon="MagnifyingGlass" size={16} />
        </Input.Icon>
      </Input>
      <Input placeholder="Email">
        <Input.Icon position="start">
          <Icon icon="Envelope" size={16} />
        </Input.Icon>
      </Input>
    </Flex>
  );
}
