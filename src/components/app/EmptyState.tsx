import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/theme';

interface Props {
  icon?: React.ReactNode;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) => {
  const t = useAppTheme();
  return (
    <View style={[styles.container, { padding: t.spacing.xl, gap: t.spacing.sm }]}>
      {icon && <View style={styles.iconWrap}>{icon}</View>}
      {title && (
        <AppText size="subheading" weight="semibold" align="center" style={styles.title}>
          {title}
        </AppText>
      )}
      {message ? <AppText muted align="center">{message}</AppText> : null}
      {actionLabel && onAction && (
        <View style={{ marginTop: t.spacing.sm }}>
          <AppButton label={actionLabel} onPress={onAction} variant="secondary" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 180 },
  iconWrap: { marginBottom: 8, opacity: 0.4 },
  title: { marginBottom: 2 },
});
