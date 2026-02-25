import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/theme';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState = ({
  message = 'Something went wrong.',
  onRetry,
}: Props) => {
  const t = useAppTheme();
  return (
    <View style={[styles.container, { padding: t.spacing.xl, gap: t.spacing.sm }]}>
      <AppText size="heading" align="center" style={{ marginBottom: t.spacing.sm }}>
        ⚠️
      </AppText>
      <AppText size="subheading" weight="semibold" align="center">
        Error
      </AppText>
      <AppText muted align="center" style={{ marginBottom: t.spacing.sm }}>
        {message}
      </AppText>
      {onRetry && <AppButton label="Try Again" onPress={onRetry} variant="secondary" />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 180 },
});
