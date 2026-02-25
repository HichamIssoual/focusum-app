import { AppBadge } from '@/components/ui/AppBadge';
import { HabitType } from '@/types';

const TONE: Record<HabitType, 'success' | 'accent' | 'purple'> = {
  SIMPLE: 'success',
  PROGRESS: 'accent',
  ELASTIC: 'purple',
};

const LABEL: Record<HabitType, string> = {
  SIMPLE: 'Simple',
  PROGRESS: 'Progress',
  ELASTIC: 'Elastic',
};

interface Props {
  type: HabitType;
}

export const TypeBadge = ({ type }: Props) => (
  <AppBadge label={LABEL[type]} tone={TONE[type]} />
);
