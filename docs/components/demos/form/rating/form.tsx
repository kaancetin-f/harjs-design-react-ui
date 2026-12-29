"use client";

import { useState } from "react";
import { Button, GridSystem, Rating } from "@/lib/ui";

const { Flex } = GridSystem;

export function RatingForm() {
  const [value, setValue] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  return (
    // noValidate: tarayıcı uyarısı yerine bileşenin doğrulama metni gösterilir
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <Flex flexDirection="column" alignItems="flex-start" gap="var(--space-16)">
        <Rating
          label="Overall rating"
          name="rating"
          required
          value={value}
          onChange={setValue}
          validation={submitted && !value ? { text: "Select a rating" } : undefined}
          config={{ locale: "en" }}
        />
        <Button type="submit" size="sm">
          Submit
        </Button>
      </Flex>
    </form>
  );
}
