"use client";

import { Rating } from "@/lib/ui";

const MOODS = [
  { emoji: "😡", text: "Very bad" },
  { emoji: "😠", text: "Bad" },
  { emoji: "😐", text: "Okay" },
  { emoji: "😊", text: "Good" },
  { emoji: "😍", text: "Great" },
];

export function RatingEmoji() {
  return (
    <Rating
      size="lg"
      defaultValue={3}
      config={{
        icon: (item) => MOODS[item - 1].emoji,
        highlight: "single",
        texts: { value: (rating) => MOODS[rating - 1].text },
        locale: "en",
      }}
    />
  );
}
