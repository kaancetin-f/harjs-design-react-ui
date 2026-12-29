'use client';

import { useState } from 'react';
import { Input } from '@/lib/ui';

export function InputTagsBlur() {
  const [keywords, setKeywords] = useState<string[]>(['design system']);

  return (
    <Input.Tags
      label="Keywords"
      placeholder="Type and leave the field"
      value={keywords}
      onChange={setKeywords}
      config={{ blur: 'add', delimiter: ';' }}
    />
  );
}
