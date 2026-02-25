import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '@/theme';

interface Props {
  onPress: () => void;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const AppFAB = ({ onPress, icon, style }: Props) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.fab,
        {
          bottom: t.spacing.xl,
          right: t.spacing.md,
          backgroundColor: t.colors.accent,
          shadowColor: t.colors.accent,
        },
        style,
      ]}
      accessibilityRole="button"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      {icon ?? <MaterialCommunityIcons name="plus" size={28} color="#fff" />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
