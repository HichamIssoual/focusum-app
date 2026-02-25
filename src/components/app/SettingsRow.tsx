import { TouchableOpacity, View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  icon?: string;
  iconColor?: string;
  label: string;
  description?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}

export const SettingsRow = ({
  icon,
  iconColor,
  label,
  description,
  onPress,
  rightElement,
  destructive,
}: Props) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
      style={[styles.row, { minHeight: t.touch.min, gap: t.spacing.sm, paddingVertical: t.spacing.sm }]}
    >
      {icon && (
        <View
          style={[
            styles.iconWrap,
            { borderRadius: t.radius.sm, backgroundColor: (iconColor ?? t.colors.accent) + '22' },
          ]}
        >
          <MaterialCommunityIcons
            name={icon as any}
            size={18}
            color={iconColor ?? t.colors.accent}
          />
        </View>
      )}
      <View style={styles.body}>
        <AppText weight="medium" color={destructive ? t.colors.danger : t.colors.text}>
          {label}
        </AppText>
        {description && <AppText size="small" muted>{description}</AppText>}
      </View>
      {rightElement ??
        (onPress ? (
          <MaterialCommunityIcons name="chevron-right" size={18} color={t.colors.textSubtle} />
        ) : null)}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
});
