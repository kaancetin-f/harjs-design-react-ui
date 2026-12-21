'use client';

import { Button } from '@/lib/ui';

export function ButtonPosition() {
  return (
    <div className="preview-position">
      <Button
        color="primary"
        size="sm"
        position={{ type: 'absolute', inset: ['top', 'left'] }}
      >
        top left
      </Button>
      <Button
        color="primary"
        size="sm"
        position={{ type: 'absolute', inset: ['top', 'right'] }}
      >
        top right
      </Button>
      <Button
        color="primary"
        size="sm"
        position={{ type: 'absolute', inset: ['bottom', 'left'] }}
      >
        bottom left
      </Button>
      <Button
        color="primary"
        size="sm"
        position={{ type: 'absolute', inset: ['bottom', 'right'] }}
      >
        bottom right
      </Button>
      <span className="preview-position-hint">relative container</span>
    </div>
  );
}
