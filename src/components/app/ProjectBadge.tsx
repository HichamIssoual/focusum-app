import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  name: string;
  color?: string | null;
  icon?: string | null;
}

export const ProjectBadge = ({ name, color }: Props) => {
  const t = useAppTheme();
  const bg = color ? color + '28' : t.colors.accentDim;
  const fg = color ?? t.colors.accent;
  return (
    <View style={[styles.badge, { backgroundColor: bg, borderRadius: t.radius.xs }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <AppText size="micro" color={fg} weight="medium" numberOfLines={1}>
        {name}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
