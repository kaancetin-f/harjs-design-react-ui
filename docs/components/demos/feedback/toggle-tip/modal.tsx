"use client";

import { useState } from "react";
import { Button, GridSystem, Modal, ToggleTip, Typography } from "@/lib/ui";

const { Flex } = GridSystem;
const { Paragraph } = Typography;

export function ToggleTipModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outlined" color="gray" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Modal title="Delete workspace" size="sm" open={{ get: open, set: setOpen }}>
        <Flex alignItems="center" gap="var(--space-4)">
          <Paragraph size="sm">Backups are kept for 30 days.</Paragraph>
          <ToggleTip size="xs" content="Contact support to restore a backup." config={{ locale: "en" }} />
        </Flex>
      </Modal>
    </>
  );
}
