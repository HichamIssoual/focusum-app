import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  name: string;
  color?: string | null;
}

export const LabelBadge = ({ name, color }: Props) => {
  const t = useAppTheme();
  const fg = color ?? t.colors.textMuted;
  return (
    <View
      style={[
        styles.badge,
        {
          borderColor: fg + '60',
          borderRadius: t.radius.xs,
          backgroundColor: fg + '18',
        },
      ]}
    >
      <AppText size="micro" color={fg} weight="medium" numberOfLines={1}>
        # {name}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
