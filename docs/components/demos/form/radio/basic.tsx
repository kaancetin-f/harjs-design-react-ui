'use client';

import { useState } from 'react';
import { Radio } from '@/lib/ui';

export function RadioBasic() {
  const [checked, setChecked] = useState(false);

  return (
    <Radio
      label="Email notifications"
      description="Send updates to your inbox."
      checked={checked}
      onChange={(e) => setChecked(e.target.checked)}
    />
  );
}
