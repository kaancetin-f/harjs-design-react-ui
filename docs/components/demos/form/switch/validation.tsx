'use client';

import { useState } from 'react';
import { Switch } from '@/lib/ui';

export function SwitchValidation() {
  const [checked, setChecked] = useState(false);

  return (
    // Doğrulama metni açılıp kapanırken kontrol yerinde kalsın: alan önceden ayrılır
    <div style={{ minHeight: 'var(--space-40)' }}>
      <Switch
        label="Enable two-factor authentication"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        validation={!checked ? { text: 'This field is required' } : undefined}
      />
    </div>
  );
}
