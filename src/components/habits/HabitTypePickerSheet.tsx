import { forwardRef, useRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppBottomSheet, AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppText } from '@/components/ui/AppText';
import { HabitType } from '@/types';
import { useAppTheme } from '@/theme';

interface Props {
  onSelect: (type: HabitType) => void;
}

const TYPE_OPTIONS: {
  value: HabitType;
  label: string;
  description: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: (t: ReturnType<typeof useAppTheme>) => string;
}[] = [
  {
    value: 'SIMPLE',
    label: 'Simple',
    description: 'Yes / No — just check it off',
    icon: 'check-circle-outline',
    color: (t) => t.colors.success,
  },
  {
    value: 'PROGRESS',
    label: 'Progress',
    description: 'Track a measurable target',
    icon: 'chart-line',
    color: (t) => t.colors.accent,
  },
  {
    value: 'ELASTIC',
    label: 'Elastic',
    description: 'Multiple difficulty levels',
    icon: 'arrow-expand-horizontal',
    color: (t) => t.colors.purple,
  },
];

export const HabitTypePickerSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ onSelect }, ref) => {
    const t = useAppTheme();
    const innerRef = useRef<AppBottomSheetRef>(null);

    // Forward ref
    if (ref) {
      if (typeof ref === 'function') {
        ref({
          expand: () => innerRef.current?.expand(),
          close: () => innerRef.current?.close(),
        });
      } else {
        (ref as React.MutableRefObject<AppBottomSheetRef | null>).current = {
          expand: () => innerRef.current?.expand(),
          close: () => innerRef.current?.close(),
        };
      }
    }

    const handleSelect = (type: HabitType) => {
      innerRef.current?.close();
      // Short delay so the sheet closes before navigation
      setTimeout(() => onSelect(type), 200);
    };

    return (
      <AppBottomSheet ref={innerRef} title="Choose Habit Type" snapPoints={['40%']}>
        <View style={styles.container}>
          {TYPE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                {
                  backgroundColor: t.colors.surface,
                  borderColor: t.colors.border,
                },
              ]}
              activeOpacity={0.7}
              onPress={() => handleSelect(opt.value)}
            >
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: opt.color(t) + '1A' },
                ]}
              >
                <MaterialCommunityIcons
                  name={opt.icon}
                  size={26}
                  color={opt.color(t)}
                />
              </View>

              <View style={styles.textCol}>
                <AppText weight="semibold">{opt.label}</AppText>
                <AppText size="small" muted>
                  {opt.description}
                </AppText>
              </View>

              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={t.colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>
      </AppBottomSheet>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textCol: {
    flex: 1,
  },
});
