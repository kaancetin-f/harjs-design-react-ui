"use client";

import { useState } from "react";
import { GridSystem, Rating, Typography } from "@/lib/ui";

const { Flex } = GridSystem;
const { Paragraph } = Typography;

const TEXTS = ["Not rated", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function RatingHover() {
  const [value, setValue] = useState(3);
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <Flex alignItems="center" gap="var(--space-12)">
      <Rating
        value={value}
        onChange={setValue}
        onHoverChange={setHovered}
        config={{ texts: { value: (rating) => TEXTS[rating] }, locale: "en" }}
      />
      <Paragraph>{TEXTS[hovered ?? value]}</Paragraph>
    </Flex>
  );
}
