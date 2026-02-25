import { TouchableOpacity, View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  title: string;
  isCompleted: boolean;
  onToggle?: () => void;
  onPress?: () => void;
  isLast?: boolean;
}

export const SubtaskRow = ({
  title,
  isCompleted,
  onToggle,
  onPress,
  isLast,
}: Props) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress ?? onToggle}
      activeOpacity={0.7}
      style={[
        styles.row,
        {
          paddingVertical: t.spacing.sm - 2,
          paddingHorizontal: t.spacing.md,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          borderBottomColor: t.colors.border,
          minHeight: t.touch.min - 8,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onToggle}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MaterialCommunityIcons
          name={isCompleted ? 'check-circle' : 'circle-outline'}
          size={18}
          color={isCompleted ? t.colors.success : t.colors.borderStrong}
        />
      </TouchableOpacity>
      <AppText
        style={[styles.title, isCompleted && styles.strike]}
        color={isCompleted ? t.colors.textSubtle : t.colors.text}
        size="small"
        numberOfLines={2}
      >
        {title}
      </AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1 },
  strike: { textDecorationLine: 'line-through' },
});
