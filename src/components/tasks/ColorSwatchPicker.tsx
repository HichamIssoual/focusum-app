import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { theme, useAppTheme } from '@/theme';

export const COLOR_SWATCHES = [
  '#ef4444', // red
  '#f97316', // orange
  '#facc15', // yellow
  '#10b981', // green
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#64748b', // slate
  '#ffffff', // white
];

type Props = {
  value: string;
  onChange: (color: string) => void;
};

export const ColorSwatchPicker = ({ value, onChange }: Props) => {
  const t = useAppTheme();
  return (
    <View style={styles.row}>
      {COLOR_SWATCHES.map((color) => {
        const active = value.toLowerCase() === color.toLowerCase();
        return (
          <TouchableOpacity
            key={color}
            style={[
              styles.swatch,
              { backgroundColor: color, borderColor: active ? t.colors.text : 'transparent' },
            ]}
            onPress={() => onChange(color)}
          >
            {active && (
              <Ionicons name="checkmark" size={12} color={t.colors.background} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
});
