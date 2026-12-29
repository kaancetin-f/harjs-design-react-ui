'use client';

import { useState } from 'react';
import { TextEditor } from '@/lib/ui';

export function TextEditorCounter() {
  const [value, setValue] = useState('<p>A short summary of the task.</p>');

  return (
    <TextEditor
      placeholder="Summary"
      height={160}
      value={value}
      onChange={(next) => setValue(next ?? '')}
      config={{ counter: { max: 120 }, locale: 'en' }}
    />
  );
}
