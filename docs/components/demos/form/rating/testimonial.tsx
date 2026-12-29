"use client";

import { Avatar, Card, GridSystem, Rating, Typography } from "@/lib/ui";

const { Flex } = GridSystem;
const { Paragraph } = Typography;

export function RatingTestimonial() {
  return (
    <div style={{ width: "100%", maxWidth: "var(--size-360)" }}>
      <Card>
        <Flex flexDirection="column" gap="var(--space-16)">
          <Rating readOnly size="xs" color="orange" value={5} config={{ locale: "en" }} />
          <Paragraph>Setup took ten minutes and the whole team was using it by the afternoon.</Paragraph>
          <Flex alignItems="center" gap="var(--space-12)">
            <Avatar name="Elif Demir" />
            <Paragraph>Elif Demir, Product Manager</Paragraph>
          </Flex>
        </Flex>
      </Card>
    </div>
  );
}
