import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppBottomSheet, AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';
import { DEFAULT_HABIT_ICON } from '@/utils/habitIcon';
import { ALLOWED_ICON_COLORS } from '@/utils/constants';

// ── Icon catalogue by category ───────────────────────────────────────────────
export type IconCategory = {
  label: string;
  icon: string; // tab icon
  items: string[];
};

export const ICON_CATEGORIES: IconCategory[] = [
  {
    label: 'Fitness',
    icon: 'dumbbell',
    items: [
      'run', 'dumbbell', 'bike', 'swim', 'walk', 'weight-lifter',
      'tennis', 'basketball', 'soccer', 'hiking', 'ski', 'karate',
      'rowing', 'rugby', 'handball', 'fencing',
    ],
  },
  {
    label: 'Health',
    icon: 'heart-pulse',
    items: [
      'heart-pulse', 'sleep', 'water', 'food-apple', 'pill',
      'leaf', 'flower', 'emoticon-happy-outline', 'face-woman-shimmer',
      'toothbrush', 'medical-bag', 'needle', 'lungs', 'eye',
    ],
  },
  {
    label: 'Work',
    icon: 'briefcase',
    items: [
      'briefcase', 'laptop', 'book-open-variant', 'pencil', 'lightbulb-outline',
      'target', 'clipboard-check-outline', 'calendar-check', 'clock-outline',
      'file-document-outline', 'notebook', 'chart-line', 'cog-outline',
      'rocket-launch', 'flash', 'trending-up', 'flag-checkered',
    ],
  },
  {
    label: 'Lifestyle',
    icon: 'home',
    items: [
      'music', 'camera', 'palette', 'home', 'dog', 'coffee', 'shopping',
      'silverware-fork-knife', 'car', 'airplane', 'beach', 'bed',
      'glass-cocktail', 'movie-open', 'gamepad-variant', 'headphones',
    ],
  },
  {
    label: 'Education',
    icon: 'school',
    items: [
      'school', 'book', 'calculator', 'translate', 'brain', 'atom',
      'microscope', 'test-tube', 'flask', 'pen', 'library',
      'alphabetical-variant',
    ],
  },
  {
    label: 'Social',
    icon: 'account-group',
    items: [
      'account-group', 'phone', 'email', 'chat', 'hand-heart', 'handshake',
      'gift', 'human-greeting', 'forum', 'earth',
    ],
  },
  {
    label: 'General',
    icon: 'star',
    items: [
      'check-circle-outline', 'checkbox-marked-circle-outline',
      'plus-circle-outline', 'star', 'heart', 'fire',
      'shield-check', 'trophy', 'timer-outline', 'repeat',
      'arrow-expand-horizontal', 'view-grid-outline',
      'progress-check', 'chart-bar', 'format-list-checks',
      'star-outline', 'weather-sunny', 'white-balance-sunny',
    ],
  },
];

// ── Public ref interface ─────────────────────────────────────────────────────
export interface IconPickerSheetRef {
  expand: () => void;
  close: () => void;
}

type Props = {
  selectedIcon: string;
  onSelect: (iconName: string) => void;
  selectedColor?: string;
  onColorSelect?: (color: string) => void;
};

// ── Component ────────────────────────────────────────────────────────────────
export const IconPickerSheet = forwardRef<IconPickerSheetRef, Props>(
  ({ selectedIcon, onSelect, selectedColor, onColorSelect }, ref) => {
    const t = useAppTheme();
    const sheetRef = useRef<AppBottomSheetRef>(null);
    const [activeCat, setActiveCat] = useState(0);

    useImperativeHandle(ref, () => ({
      expand: () => sheetRef.current?.expand(),
      close: () => sheetRef.current?.close(),
    }));

    const handleSelect = useCallback(
      (name: string) => {
        onSelect(name);
        sheetRef.current?.close();
      },
      [onSelect],
    );

    const categoryIcons = ICON_CATEGORIES[activeCat]?.items ?? [];
    const previewColor = selectedColor || t.colors.text;

    return (
      <AppBottomSheet ref={sheetRef} snapPoints={['80%']} title="Choose Icon">
        <View style={styles.container}>
          {/* Color picker row */}
          {onColorSelect && (
            <View
              style={[
                styles.colorSection,
                { paddingHorizontal: t.spacing.md, marginBottom: t.spacing.sm },
              ]}
            >
              <AppText size="small" weight="medium" muted style={{ marginBottom: 6 }}>
                COLOR
              </AppText>
              <View style={styles.colorRow}>
                {ALLOWED_ICON_COLORS.map((color) => {
                  const isActive = selectedColor === color;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => onColorSelect(color)}
                      style={[
                        styles.colorCircle,
                        {
                          backgroundColor: color,
                          borderColor: isActive ? t.colors.text : 'transparent',
                        },
                      ]}
                    >
                      {isActive && (
                        <MaterialCommunityIcons name="check" size={16} color="#fff" />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
          {/* Category tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[
              styles.tabsRow,
              { paddingHorizontal: t.spacing.md, gap: t.spacing.xs },
            ]}
          >
            {ICON_CATEGORIES.map((cat, idx) => {
              const active = idx === activeCat;
              return (
                <Pressable
                  key={cat.label}
                  onPress={() => setActiveCat(idx)}
                  style={[
                    styles.tab,
                    {
                      paddingHorizontal: t.spacing.sm + 2,
                      paddingVertical: t.spacing.xs + 2,
                      borderRadius: t.radius.pill,
                      backgroundColor: active
                        ? t.colors.accent + '22'
                        : t.colors.surfaceAlt,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={cat.icon as any}
                    size={16}
                    color={active ? t.colors.accent : t.colors.textMuted}
                  />
                  <AppText
                    size="small"
                    weight={active ? 'semibold' : 'regular'}
                    color={active ? t.colors.accent : t.colors.textMuted}
                  >
                    {cat.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Icon grid */}
          <FlatList
            key={activeCat}
            data={categoryIcons}
            numColumns={5}
            keyExtractor={(item) => item}
            contentContainerStyle={{
              paddingHorizontal: t.spacing.md,
              paddingTop: t.spacing.sm,
              paddingBottom: t.spacing.xl,
            }}
            columnWrapperStyle={styles.gridRow}
            renderItem={({ item }) => {
              const isActive = item === selectedIcon;
              return (
                <Pressable
                  onPress={() => handleSelect(item)}
                  style={[
                    styles.iconCell,
                    {
                      borderRadius: t.radius.md,
                      backgroundColor: isActive
                        ? t.colors.accent + '22'
                        : 'transparent',
                      borderColor: isActive
                        ? t.colors.accent
                        : 'transparent',
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item as any}
                    size={28}
                    color={
                      isActive ? t.colors.accent : previewColor
                    }
                  />
                </Pressable>
              );
            }}
          />
        </View>
      </AppBottomSheet>
    );
  },
);

IconPickerSheet.displayName = 'IconPickerSheet';

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gridRow: {
    justifyContent: 'flex-start',
    gap: 4,
    marginBottom: 4,
  },
  iconCell: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  colorSection: {},
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
  },
});
