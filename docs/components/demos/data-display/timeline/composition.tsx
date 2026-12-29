"use client";

import { Avatar, Button, Card, Chip, GridSystem, Icon, Timeline, Typography } from "@/lib/ui";

const { Flex } = GridSystem;
const { Paragraph } = Typography;

export function TimelineComposition() {
  return (
    <Timeline size="lg" variant="surface" color="gray">
      <Timeline.Item
        indicator={<Icon icon="Columns" />}
        title={
          <Flex flexWrap="wrap" alignItems="center" gap="var(--space-8)">
            Lucas Moras changed the labels
            <Chip text="Design" color="purple" variant="surface" size="sm" />
            <Chip text="API" color="blue" variant="surface" size="sm" />
          </Flex>
        }
        description="1 January 2026"
      />
      <Timeline.Item
        indicator={<Icon icon="UserMinus" />}
        color="red"
        title="Jenna Smith removed Enas"
        description="12 January 2026"
      />
      <Timeline.Item
        indicator={<Avatar name="Erica Stone" color="primary" aria-hidden />}
        title="Erica Stone commented"
        description="12 January 2026"
      >
        <Card>
          <Flex flexDirection="column" alignItems="flex-start" gap="var(--space-12)">
            <Paragraph>The new flow is much easier to follow. Can we ship it with the next release?</Paragraph>
            <Button size="sm" variant="outlined" color="gray">
              Reply
            </Button>
          </Flex>
        </Card>
      </Timeline.Item>
    </Timeline>
  );
}
