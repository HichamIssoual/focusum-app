import { ScrollView, TouchableOpacity, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

interface Segment<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface Props<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function AppFilterSegment<T extends string>({
  segments,
  value,
  onChange,
}: Props<T>) {
  const t = useAppTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: t.spacing.md, gap: t.spacing.sm, paddingVertical: t.spacing.sm },
      ]}
    >
      {segments.map((seg) => {
        const active = seg.value === value;
        return (
          <TouchableOpacity
            key={seg.value}
            onPress={() => onChange(seg.value)}
            activeOpacity={0.7}
            style={[
              styles.pill,
              {
                borderColor: active ? t.colors.accent : t.colors.border,
                backgroundColor: active ? t.colors.accent : t.colors.surface,
                minHeight: t.touch.min,
              },
            ]}
          >
            {seg.icon && <View style={{ marginRight: t.spacing.xs }}>{seg.icon}</View>}
            <AppText
              size="small"
              weight={active ? 'semibold' : 'regular'}
              color={active ? '#FFFFFF' : t.colors.textMuted}
            >
              {seg.label}
            </AppText>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
