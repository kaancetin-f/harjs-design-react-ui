"use client";

import { useState } from "react";
import { Icon, Input } from "@/lib/ui";

// Standard Input: etiket alanın üstünde sabit durur.
export function InputBasic() {
  const [value, setValue] = useState("");

  return (
    <Input
      label="Email"
      placeholder="name@example.com"
      required
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

// Floating label: label verilmezse placeholder alanla birlikte hareket eden etiket olur.
export function InputFloating() {
  const [value, setValue] = useState("");

  return <Input placeholder="Email" value={value} onChange={(e) => setValue(e.target.value)} />;
}

export function InputTextarea() {
  const [value, setValue] = useState("");

  return (
    <Input.Textarea
      label="Message"
      placeholder="Write a short note"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

// Parola: solda kilit, sağda göster/gizle düğmesi (otomatik).
export function InputPassword() {
  const [value, setValue] = useState("");

  return (
    <Input label="Password" type="password" value={value} onChange={(e) => setValue(e.target.value)}>
      <Input.Icon position="start">
        <Icon icon="Lock" size={16} />
      </Input.Icon>
    </Input>
  );
}
