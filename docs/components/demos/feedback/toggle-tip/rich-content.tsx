"use client";

import { Button, GridSystem, ToggleTip, Typography } from "@/lib/ui";

const { Flex } = GridSystem;
const { Title, Paragraph } = Typography;

export function ToggleTipRichContent() {
  return (
    <ToggleTip
      aria-label="Storage limit"
      content={
        <Flex flexDirection="column" alignItems="flex-start" gap="var(--space-8)">
          <Title size="xs">Storage limit</Title>
          <Paragraph size="sm">Your plan includes 10 GB. Files in the trash count towards it.</Paragraph>
          <Button size="xs" variant="outlined" color="gray">
            Empty trash
          </Button>
        </Flex>
      }
      config={{ arrow: true, locale: "en" }}
    >
      <Button variant="outlined" color="gray">
        8.4 GB used
      </Button>
    </ToggleTip>
  );
}
