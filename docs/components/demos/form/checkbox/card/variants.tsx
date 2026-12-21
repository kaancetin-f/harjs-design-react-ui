'use client';

import { Checkbox, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

// Button örneklerindeki gibi: varsayılan nötr kart ve renkli vurgular aynı başlık düzeniyle
const cards = [
  { label: 'Neutral outlined (default)', variant: 'outlined', color: 'white' },
  { label: 'Blue outlined', variant: 'outlined', color: 'blue' },
  { label: 'Blue subtle', variant: 'surface-borderless', color: 'blue' },
  { label: 'Blue filled', variant: 'filled', color: 'blue' },
] as const;

export function CheckboxCardVariants() {
  return (
    <Flex flexDirection="column" gap="var(--space-12)" width="min(100%, 420px)">
      {cards.map((card, index) => (
        <Checkbox.Card
          key={card.label}
          title={card.label}
          description="The whole card toggles this option."
          variant={card.variant}
          color={card.color}
          defaultChecked={index === 0}
        />
      ))}
    </Flex>
  );
}
