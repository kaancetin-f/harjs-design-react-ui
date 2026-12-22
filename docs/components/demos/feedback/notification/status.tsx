'use client';

import { useState } from 'react';
import { Button, Icon, Notification } from '@/lib/ui';

type Status = 'information' | 'success' | 'warning' | 'error';
type Action = {
  id: string;
  label: string;
  icon: 'UserPlus' | 'UserMinus' | 'LinkSimple' | 'Copy' | 'ShieldWarning';
  status: Status;
  title: string;
  message: string;
};

// Tasarım sistemi örneği: tek bir bağlam kartı, altında aynı nötr stilde iki sütunlu Subtle aksiyonlar.
const actions: Action[] = [
  {
    id: 'invite',
    label: 'Invite teammate',
    icon: 'UserPlus',
    status: 'success',
    title: 'Invitation sent',
    message: 'Your teammate can now join the workspace.',
  },
  {
    id: 'revoke',
    label: 'Revoke access',
    icon: 'UserMinus',
    status: 'error',
    title: 'Access removed',
    message: 'The member can no longer open this workspace.',
  },
  {
    id: 'link',
    label: 'Create invite link',
    icon: 'LinkSimple',
    status: 'information',
    title: 'Invite link created',
    message: 'Share the secure link with your team.',
  },
  {
    id: 'copy',
    label: 'Copy workspace ID',
    icon: 'Copy',
    status: 'information',
    title: 'Workspace ID copied',
    message: 'You can paste it into a support request.',
  },
  {
    id: 'access',
    label: 'Check permissions',
    icon: 'ShieldWarning',
    status: 'warning',
    title: 'Permissions need review',
    message: 'Some members have access that may be outdated.',
  },
];

export function NotificationStatus() {
  const [trigger, setTrigger] = useState(false);
  const [active, setActive] = useState<Action>(actions[0]);

  return (
    <div className="demo-notification-card">
      <div className="demo-notification-card-head">
        <span className="demo-notification-card-icon" aria-hidden>
          <Icon icon="UsersThree" size={20} />
        </span>
        <div>
          <strong>Team workspace</strong>
          <p>Manage members and access</p>
        </div>
      </div>
      <div className="demo-notification-card-actions">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant="surface-borderless"
            color="gray"
            size="sm"
            align="left"
            fullWidth
            icon={{ element: <Icon icon={action.icon} size={16} />, position: 'start' }}
            onClick={() => {
              setActive(action);
              setTrigger((value) => !value);
            }}
          >
            {action.label}
          </Button>
        ))}
      </div>
      <Notification
        title={active.title}
        message={active.message}
        status={active.status}
        direction="bottom-left"
        trigger={trigger}
      />
    </div>
  );
}
