import { View } from 'react-native';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  label: string;
  value: number | string;
  unit?: string;
  accent?: boolean;
  color?: string;
  icon?: React.ReactNode;
}

export const MetricCard = ({
  label,
  value,
  unit,
  accent,
  color,
  icon,
}: Props) => {
  const t = useAppTheme();
  return (
    <AppCard style={{ flex: 1, minWidth: 100 }} elevated={accent}>
      {icon && <View style={{ marginBottom: t.spacing.xs }}>{icon}</View>}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: 2 }}>
        <AppText
          size="metric"
          weight="bold"
          color={color ?? (accent ? t.colors.accent : t.colors.text)}
          mono
        >
          {String(value)}
        </AppText>
        {unit && (
          <AppText size="small" muted style={{ marginBottom: 4 }}>
            {unit}
          </AppText>
        )}
      </View>
      <AppText size="small" muted>
        {label}
      </AppText>
    </AppCard>
  );
};
