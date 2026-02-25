import {
  TouchableOpacity,
  View,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import { useAppTheme, AppThemeValue } from '@/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const HEIGHT: Record<Size, number> = { sm: 36, md: 44, lg: 52 };
const FONT_SIZE: Record<Size, keyof AppThemeValue['typography']> = {
  sm: 'small',
  md: 'body',
  lg: 'body',
};

export const AppButton = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  icon,
  iconRight,
  style,
  fullWidth,
}: Props) => {
  const t = useAppTheme();

  const BG: Record<Variant, string> = {
    primary: t.colors.accent,
    secondary: t.colors.surfaceAlt,
    danger: t.colors.dangerDim,
    ghost: 'transparent',
  };

  const TEXT_COLOR: Record<Variant, string> = {
    primary: '#FFFFFF',
    secondary: t.colors.text,
    danger: t.colors.danger,
    ghost: t.colors.textMuted,
  };

  const BORDER_COLOR: Record<Variant, string> = {
    primary: 'transparent',
    secondary: t.colors.border,
    danger: t.colors.danger + '44',
    ghost: 'transparent',
  };

  const radius = size === 'sm' ? t.radius.sm : t.radius.md;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.base,
        {
          height: HEIGHT[size],
          borderRadius: radius,
          backgroundColor: BG[variant],
          borderColor: BORDER_COLOR[variant],
          paddingHorizontal: t.spacing.md,
          opacity: disabled ? 0.48 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={TEXT_COLOR[variant]} size="small" />
      ) : (
        <View style={styles.row}>
          {icon && <View style={styles.iconLeft}>{icon}</View>}
          <AppText
            size={FONT_SIZE[size]}
            weight="semibold"
            color={TEXT_COLOR[variant]}
          >
            {label}
          </AppText>
          {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconLeft: { marginRight: 2 },
  iconRight: { marginLeft: 2 },
});
