import { View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppSkeleton } from '@/components/ui/AppSkeleton';
import { useAppTheme } from '@/theme';

interface Props { lines?: number; }

export const SkeletonCard = ({ lines = 2 }: Props) => {
  const t = useAppTheme();
  return (
    <AppCard>
      {Array.from({ length: lines }).map((_, i) => (
        <AppSkeleton
          key={i}
          width={i === 0 ? '70%' : '40%'}
          height={i === 0 ? 16 : 12}
          style={i > 0 ? { marginTop: t.spacing.sm } : undefined}
        />
      ))}
    </AppCard>
  );
};
