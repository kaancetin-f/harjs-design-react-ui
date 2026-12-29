'use client';

import { useState } from 'react';
import { Input } from '@/lib/ui';

export function InputTagsLimit() {
  const [tags, setTags] = useState<string[]>(['Istanbul', 'Ankara']);

  return (
    <Input.Tags
      label="Cities (up to 3)"
      placeholder="Add a city"
      max={3}
      maxLength={12}
      value={tags}
      onChange={setTags}
    />
  );
}
