'use client';

import { Button, GridSystem, Icon } from '@/lib/ui';

const { Flex } = GridSystem;

export function ButtonGroupBasic() {
  return (
    <Flex flexDirection="column" alignItems="flex-start" gap="var(--space-24)">
      <Button.Group aria-label="Document actions">
        <Button icon={{ element: <Icon icon="Floppy-Fill" size={20} /> }}>Save draft</Button>
        <Button icon={{ element: <Icon icon="Export" size={20} /> }}>Share</Button>
        <Button shape="square" aria-label="More options" icon={{ element: <Icon icon="DotsThree" size={20} /> }} />
      </Button.Group>
      <Button.Group aria-label="Page actions">
        <Button icon={{ element: <Icon icon="CaretLeft" size={20} /> }}>Previous</Button>
        <Button icon={{ element: <Icon icon="CaretRight" size={20} />, position: 'end' }}>Next</Button>
      </Button.Group>
      <Button.Group aria-label="Paragraph alignment actions">
        <Button shape="square" aria-label="Align left" icon={{ element: <Icon icon="TextAlingLeft" size={20} /> }} />
        <Button shape="square" aria-label="Align center" icon={{ element: <Icon icon="TextAlingCenter" size={20} /> }} />
        <Button shape="square" aria-label="Align right" icon={{ element: <Icon icon="TextAlingRight" size={20} /> }} />
      </Button.Group>
    </Flex>
  );
}
