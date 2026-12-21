'use client';

import { useState } from 'react';
import { Button, Notification } from '@/lib/ui';

export function NotificationStack() {
  const [trigger, setTrigger] = useState(false);

  return (
    <>
      <Button variant="outlined" color="primary" onClick={() => setTrigger((value) => !value)}>
        Push toast
      </Button>
      <Notification
        title="Deploy queued"
        message="Push more than five to see them pile up."
        status="warning"
        direction="bottom-left"
        trigger={trigger}
      />
    </>
  );
}
