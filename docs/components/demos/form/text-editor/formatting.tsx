'use client';

import { useState } from 'react';
import { TextEditor } from '@/lib/ui';

export function TextEditorFormatting() {
  const [value, setValue] = useState(
    '<h2>Release notes</h2><p>Select text to format it, or press <b>Ctrl/⌘ + K</b> to add a <a href="https://harjs.design">link</a>.</p><blockquote>Keep it short.</blockquote>',
  );

  return (
    <TextEditor
      placeholder="Release notes"
      height={240}
      value={value}
      onChange={(next) => setValue(next ?? '')}
      config={{ locale: 'en' }}
      toolbar={[
        'undo',
        'redo',
        'divider',
        'heading1',
        'heading2',
        'heading3',
        'divider',
        'bold',
        'italic',
        'underline',
        'strikethrough',
        'divider',
        'bulletList',
        'numberList',
        'quote',
        'divider',
        'link',
      ]}
    />
  );
}
