'use client';

import { useState } from 'react';
import { Select } from '@/lib/ui';

type Option = { value: string | number | null; text: string };

const options: Option[] = [
  { value: 'react', text: 'React' },
  { value: 'vue', text: 'Vue' },
  { value: 'svelte', text: 'Svelte' },
  { value: 'angular', text: 'Angular' },
];

export function SelectBasic() {
  const [value, setValue] = useState<Option | undefined>(undefined);

  return (
    <Select
      label="Framework"
      placeholder="Choose a framework"
      required
      options={options}
      value={value}
      onChange={setValue}
    />
  );
}

// Floating Select: label verilmezse placeholder alanla birlikte hareket eden etiket olur.
export function SelectFloating() {
  const [value, setValue] = useState<Option | undefined>(undefined);

  return <Select placeholder="Framework" required options={options} value={value} onChange={setValue} />;
}
