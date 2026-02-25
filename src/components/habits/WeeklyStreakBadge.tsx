import { View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

type Props = {
  currentStreak: number;
  isCompletedToday: boolean;
};

export const WeeklyStreakBadge = ({ currentStreak, isCompletedToday }: Props) => {
  const t = useAppTheme();
  const color = isCompletedToday ? t.colors.success : t.colors.textMuted;
  const bgColor = isCompletedToday ? t.colors.successDim : t.colors.surfaceAlt;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: bgColor,
        paddingHorizontal: t.spacing.sm,
        paddingVertical: 3,
        borderRadius: t.radius.pill,
      }}
    >
      <MaterialCommunityIcons
        name={currentStreak > 0 ? 'fire' : 'fire-off'}
        size={14}
        color={color}
      />
      <AppText size="micro" weight="semibold" color={color}>
        {currentStreak}
      </AppText>
    </View>
  );
};
