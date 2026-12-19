'use client';

import { Button, GridSystem, Icon } from '@/lib/ui';

const { Flex } = GridSystem;

export function ButtonSplitBasic() {
  return (
    <Flex flexWrap="wrap" alignItems="flex-start" gap="var(--space-24)">
      <Button.Split icon={{ element: <Icon icon="Floppy-Fill" size={20} /> }}>
        Save draft
        <Button icon={{ element: <Icon icon="Front" size={20} /> }}>Save a copy</Button>
        <Button icon={{ element: <Icon icon="Folder" size={20} /> }}>Save to folder</Button>
        <Button icon={{ element: <Icon icon="Download" size={20} /> }}>Export</Button>
      </Button.Split>
      <Button.Split variant="filled" color="primary">
        Publish
        <Button>Publish later</Button>
        <Button>Schedule</Button>
      </Button.Split>
    </Flex>
  );
}
