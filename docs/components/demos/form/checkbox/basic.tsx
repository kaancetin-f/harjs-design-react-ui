'use client';

import { useState } from 'react';
import { Checkbox } from '@/lib/ui';

export function CheckboxBasic() {
  const [checked, setChecked] = useState(false);

  return (
    <Checkbox
      label="Include weekly summary"
      description="Receive a short overview of recent activity."
      checked={checked}
      onChange={(e) => setChecked(e.target.checked)}
    />
  );
}
