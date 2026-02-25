import { ActivityIndicator, Pressable, StyleSheet, ViewStyle } from 'react-native';

import { AppText } from './AppText';
import { theme, useAppTheme } from '@/theme';

type Props = {
  title: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
  style?: ViewStyle;
};

export const PrimaryButton = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style
}: Props) => {
  const t = useAppTheme();
  const backgroundColor =
    variant === 'primary' ? t.colors.accent : t.colors.surfaceAlt;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          opacity: pressed || disabled ? 0.7 : 1
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={t.colors.text} />
      ) : (
        <AppText weight="medium">{title}</AppText>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    alignItems: 'center'
  }
});
