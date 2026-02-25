import { forwardRef, useRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppBottomSheet, AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

export type HabitSortOption = 'alphabetical' | 'streak' | 'recent';

type Props = {
  value: HabitSortOption;
  onChange: (opt: HabitSortOption) => void;
};

const OPTIONS: { value: HabitSortOption; label: string; icon: string; description: string }[] = [
  {
    value: 'alphabetical',
    label: 'Alphabetical',
    icon: 'sort-alphabetical-ascending',
    description: 'Sort habits A → Z',
  },
  {
    value: 'streak',
    label: 'Most consistent',
    icon: 'fire',
    description: 'Longest current streak first',
  },
  {
    value: 'recent',
    label: 'Recently active',
    icon: 'clock-outline',
    description: 'Last completed first',
  },
];

export const HabitSortSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ value, onChange }, ref) => {
    const t = useAppTheme();
    const innerRef = useRef<AppBottomSheetRef>(null);

    const expand = () => innerRef.current?.expand();
    const close = () => innerRef.current?.close();

    if (ref) {
      if (typeof ref === 'function') {
        ref({ expand, close });
      } else {
        ref.current = { expand, close };
      }
    }

    const handleSelect = (opt: HabitSortOption) => {
      onChange(opt);
      innerRef.current?.close();
    };

    return (
      <AppBottomSheet ref={innerRef} snapPoints={['35%']} title="Sort Habits">
        <View style={[styles.content, { paddingHorizontal: t.spacing.md, gap: t.spacing.xs }]}>
          {OPTIONS.map((opt) => {
            const active = value === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => handleSelect(opt.value)}
                activeOpacity={0.7}
                style={[
                  styles.option,
                  {
                    backgroundColor: active ? t.colors.accent + '18' : 'transparent',
                    borderRadius: t.radius.md,
                    paddingHorizontal: t.spacing.md,
                    paddingVertical: t.spacing.sm + 2,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={opt.icon as any}
                  size={20}
                  color={active ? t.colors.accent : t.colors.textMuted}
                />
                <View style={{ flex: 1 }}>
                  <AppText
                    weight={active ? 'semibold' : 'regular'}
                    color={active ? t.colors.accent : t.colors.text}
                  >
                    {opt.label}
                  </AppText>
                  <AppText size="micro" muted>
                    {opt.description}
                  </AppText>
                </View>
                {active && (
                  <MaterialCommunityIcons
                    name="check"
                    size={18}
                    color={t.colors.accent}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </AppBottomSheet>
    );
  },
);

HabitSortSheet.displayName = 'HabitSortSheet';

const styles = StyleSheet.create({
  content: { flex: 1 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
