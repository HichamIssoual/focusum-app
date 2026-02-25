import { AppBadge } from '@/components/ui/AppBadge';

const PRIORITY_TONE = [
  'muted',
  'success',
  'warning',
  'danger',
] as const;

const PRIORITY_LABEL = ['—', 'Low', 'Medium', 'High'];

interface Props {
  priority: number;
}

export const PriorityBadge = ({ priority }: Props) => (
  <AppBadge
    label={PRIORITY_LABEL[priority] ?? String(priority)}
    tone={PRIORITY_TONE[priority] ?? 'muted'}
  />
);
