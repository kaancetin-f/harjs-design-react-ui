'use client';

import { Button, GridSystem, Icon } from '@/lib/ui';

const { Flex } = GridSystem;

export function ButtonActionBasic() {
  return (
    <Flex flexWrap="wrap" alignItems="flex-start" gap="var(--space-16)">
      <Button.Action>
        <Button icon={{ element: <Icon icon="Folder" size={20} /> }}>Open details</Button>
        <Button icon={{ element: <Icon icon="Export" size={20} /> }}>Share project</Button>
        <Button icon={{ element: <Icon icon="Front" size={20} /> }}>Duplicate project</Button>
        <Button color="red" icon={{ element: <Icon icon="Trash-Fill" size={20} /> }}>
          Delete project
        </Button>
      </Button.Action>
      <Button.Action title="Actions" _icon={{ element: <Icon icon="ChevronDown" size={16} />, position: 'end' }}>
        <Button icon={{ element: <Icon icon="Download" size={20} /> }}>Download</Button>
        <Button icon={{ element: <Icon icon="Upload" size={20} /> }}>Upload</Button>
      </Button.Action>
    </Flex>
  );
}
