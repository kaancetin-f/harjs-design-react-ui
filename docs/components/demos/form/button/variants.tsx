'use client';

import { Button, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

// Tasarım sistemindeki dört stil; ghost = borderless, subtle = surface-borderless.
const styles = [
  { variant: 'filled', label: 'Filled' },
  { variant: 'outlined', label: 'Outlined' },
  { variant: 'borderless', label: 'Ghost' },
  { variant: 'surface-borderless', label: 'Subtle' },
] as const;

const colors = [
  { color: 'primary', label: 'Brand' },
  { color: 'gray', label: 'Neutral' },
  { color: 'red', label: 'Danger' },
] as const;

export function ButtonVariants() {
  return (
    <Flex flexDirection="column" gap="var(--space-12)">
      {colors.map(({ color, label }) => (
        <Flex key={color} flexWrap="wrap" alignItems="center" gap="var(--space-12)">
          {styles.map((style) => (
            <Button key={style.variant} variant={style.variant} color={color}>
              {`${label} ${style.label}`}
            </Button>
          ))}
        </Flex>
      ))}
    </Flex>
  );
}
