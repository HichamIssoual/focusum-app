import { View } from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

type Tone = 'accent' | 'success' | 'warning' | 'danger' | 'purple' | 'muted';
type Size = 'sm' | 'md';

interface Props {
  label: string;
  tone?: Tone;
  size?: Size;
}

export const AppBadge = ({ label, tone = 'muted', size = 'sm' }: Props) => {
  const t = useAppTheme();

  const BG: Record<Tone, string> = {
    accent: t.colors.accent + '22',
    success: t.colors.successDim,
    warning: t.colors.warningDim,
    danger: t.colors.dangerDim,
    purple: t.colors.purpleDim,
    muted: t.colors.surfaceAlt,
  };

  const FG: Record<Tone, string> = {
    accent: t.colors.accentSoft,
    success: t.colors.success,
    warning: t.colors.warning,
    danger: t.colors.danger,
    purple: t.colors.purple,
    muted: t.colors.textMuted,
  };

  return (
    <View
      style={{
        paddingHorizontal: t.spacing.sm,
        paddingVertical: size === 'md' ? 4 : 2,
        borderRadius: t.radius.pill,
        alignSelf: 'flex-start',
        backgroundColor: BG[tone],
      }}
    >
      <AppText size="micro" weight="semibold" color={FG[tone]}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );
};
