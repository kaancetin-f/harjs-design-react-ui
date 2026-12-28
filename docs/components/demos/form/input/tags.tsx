'use client';

import { useState } from 'react';
import { Input } from '@/lib/ui';

export function InputTags() {
  const [tags, setTags] = useState<string[]>(['React', 'TypeScript']);

  return (
    <Input.Tags
      label="Skills"
      placeholder="Add a skill"
      value={tags}
      onChange={setTags}
      config={{ editable: true }}
    />
  );
}
