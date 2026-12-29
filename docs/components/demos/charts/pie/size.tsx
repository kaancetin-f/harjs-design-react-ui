'use client';

import { Pie } from '@/lib/ui';

const traffic = [
  { value: 60, text: 'Mobile' },
  { value: 30, text: 'Desktop' },
  { value: 10, text: 'Tablet' },
];

export function PieSize() {
  return <Pie title="Traffic" data={traffic} size={120} />;
}
