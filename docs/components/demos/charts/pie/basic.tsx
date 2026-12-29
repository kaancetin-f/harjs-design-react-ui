'use client';

import { Pie } from '@/lib/ui';

const orders = [
  { value: 420, text: 'Delivered' },
  { value: 180, text: 'In transit' },
  { value: 120, text: 'Preparing' },
  { value: 80, text: 'Cancelled' },
];

export function PieBasic() {
  return <Pie title="Orders" data={orders} />;
}
