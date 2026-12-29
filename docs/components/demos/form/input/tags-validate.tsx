'use client';

import { useState } from 'react';
import { Input } from '@/lib/ui';

export function InputTagsValidate() {
  const [emails, setEmails] = useState<string[]>(['ayse@example.com']);
  const [rejected, setRejected] = useState<string>();

  return (
    <Input.Tags
      label="Recipients"
      placeholder="Add an email"
      value={emails}
      onChange={(next) => {
        setEmails(next);
        setRejected(undefined);
      }}
      validate={(value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)}
      onReject={({ value }) => setRejected(value)}
      validation={rejected ? { text: `"${rejected}" is not a valid email.` } : undefined}
    />
  );
}
