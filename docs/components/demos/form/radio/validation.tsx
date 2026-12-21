'use client';

import { useState } from 'react';
import { Radio } from '@/lib/ui';

export function RadioValidation() {
  const [checked, setChecked] = useState(false);

  return (
    // Doğrulama metni açılıp kapanırken kontrol yerinde kalsın: alan önceden ayrılır
    <div style={{ minHeight: 'var(--space-40)' }}>
      <Radio
        label="Notify me"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        validation={!checked ? { text: 'This field is required' } : undefined}
      />
    </div>
  );
}

export function RadioValidationGroup() {
  const [selected, setSelected] = useState('');

  return (
    // Doğrulama metni açılıp kapanırken kontrol yerinde kalsın: alan önceden ayrılır
    <div style={{ minHeight: 'var(--size-160)' }}>
      <Radio.Group
        name="plan"
        title="Plan"
        orientation="vertical"
       
        onChange={(e) => setSelected(e.target.value)}
        validation={!selected ? { text: 'Select an option' } : undefined}
      >
        <Radio label="Starter" value="starter" checked={selected === 'starter'} />
        <Radio label="Pro" value="pro" checked={selected === 'pro'} />
        <Radio label="Enterprise" value="enterprise" checked={selected === 'enterprise'} />
      </Radio.Group>
    </div>
  );
}
