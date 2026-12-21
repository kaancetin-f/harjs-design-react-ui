'use client';

import { Button, Card, Chip, GridSystem, Typography } from '@/lib/ui';

const { Flex } = GridSystem;
const { Paragraph } = Typography;

const people = [
  {
    initials: 'AL',
    name: 'Ada Lovelace',
    role: 'Staff engineer',
    tone: { bg: 'light-dark(var(--blue-100), var(--blue-900))', fg: 'light-dark(var(--blue-700), var(--blue-300))' },
    chip: { text: 'Online', color: 'green' as const },
  },
  {
    initials: 'GH',
    name: 'Grace Hopper',
    role: 'Design lead',
    tone: { bg: 'light-dark(var(--purple-100), var(--purple-900))', fg: 'light-dark(var(--purple-700), var(--purple-300))' },
    chip: { text: 'In a meeting', color: 'orange' as const },
  },
  {
    initials: 'AT',
    name: 'Alan Turing',
    role: 'Research',
    tone: { bg: 'light-dark(var(--teal-100), var(--teal-900))', fg: 'light-dark(var(--teal-700), var(--teal-300))' },
    chip: { text: 'Away', color: 'gray' as const },
  },
];

export function CardTeam() {
  return (
    <Flex flexWrap="wrap" gap="var(--space-16)" width="100%">
      {people.map((person) => (
        <div key={person.name} style={{ flex: '1 1 16rem', minWidth: 0 }}>
          <Card>
            <Flex flexDirection="column" gap="var(--space-16)">
              <Flex alignItems="center" gap="var(--space-12)">
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '2.5rem',
                    height: '2.5rem',
                    borderRadius: '999px',
                    background: person.tone.bg,
                    color: person.tone.fg,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    flexShrink: 0,
                  }}
                >
                  {person.initials}
                </span>
                <Flex flexDirection="column" gap="var(--space-2)" flexGrow={1}>
                  <span style={{ fontWeight: 600, color: 'light-dark(var(--gray-800), var(--gray-200))', lineHeight: 1.3 }}>{person.name}</span>
                  <Paragraph size="sm" color="gray-500">
                    {person.role}
                  </Paragraph>
                </Flex>
              </Flex>
              <Flex alignItems="center" justifyContent="space-between" gap="var(--space-8)">
                <Chip text={person.chip.text} color={person.chip.color} variant="surface" size="sm" />
                <Button variant="borderless" color="primary" size="sm">
                  Message
                </Button>
              </Flex>
            </Flex>
          </Card>
        </div>
      ))}
    </Flex>
  );
}
