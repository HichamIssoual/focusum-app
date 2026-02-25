import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppDivider } from '@/components/ui/AppDivider';
import { HabitType } from '@/types';
import { useAppTheme } from '@/theme';

// ── Public type ──────────────────────────────────────────────
export type TypeFilter = 'ALL' | HabitType;

// ── Constants ────────────────────────────────────────────────
const DRAWER_WIDTH = 260;
const ANIM_DURATION = 250;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── Menu items (same as old drawer) ─────────────────────────
type MenuItem = {
  label: string;
  icon: string;
  typeFilter: TypeFilter;
  color: (t: ReturnType<typeof useAppTheme>) => string;
};

const MENU_ITEMS: MenuItem[] = [
  {
    label: 'All Habits',
    icon: 'view-grid-outline',
    typeFilter: 'ALL',
    color: (t) => t.colors.accent,
  },
  {
    label: 'Simple',
    icon: 'check-circle-outline',
    typeFilter: 'SIMPLE',
    color: (t) => t.colors.success,
  },
  {
    label: 'Progress',
    icon: 'chart-line',
    typeFilter: 'PROGRESS',
    color: (t) => t.colors.accent,
  },
  {
    label: 'Elastic',
    icon: 'arrow-expand-horizontal',
    typeFilter: 'ELASTIC',
    color: (t) => t.colors.purple,
  },
];

// ── Props ────────────────────────────────────────────────────
interface HabitsFilterDrawerProps {
  visible: boolean;
  activeFilter: TypeFilter;
  onClose: () => void;
  onSelectFilter: (filter: TypeFilter) => void;
  onAddHabit: () => void;
}

// ── Component ────────────────────────────────────────────────
export const HabitsFilterDrawer = ({
  visible,
  activeFilter,
  onClose,
  onSelectFilter,
  onAddHabit,
}: HabitsFilterDrawerProps) => {
  const t = useAppTheme();
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: -DRAWER_WIDTH,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translateX, backdropOpacity]);

  const handleSelect = (filter: TypeFilter) => {
    onSelectFilter(filter);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          styles.drawer,
          {
            width: DRAWER_WIDTH,
            backgroundColor: t.colors.surface,
            transform: [{ translateX }],
          },
        ]}
      >
        {/* Header */}
        <View style={[styles.header, { paddingHorizontal: t.spacing.lg }]}>
          <MaterialCommunityIcons
            name="repeat"
            size={28}
            color={t.colors.accent}
          />
          <AppText
            size="heading"
            weight="bold"
            style={{ marginLeft: t.spacing.sm }}
          >
            Habits
          </AppText>
        </View>

        <AppDivider spacing="sm" />

        {/* Menu items */}
        <View style={[styles.menu, { gap: t.spacing.xs }]}>
          {MENU_ITEMS.map((item) => {
            const isActive = activeFilter === item.typeFilter;
            const c = item.color(t);

            return (
              <TouchableOpacity
                key={item.typeFilter}
                style={[
                  styles.menuItem,
                  {
                    paddingVertical: t.spacing.sm + 2,
                    paddingHorizontal: t.spacing.md,
                    borderRadius: t.radius.md,
                    backgroundColor: isActive ? c + '18' : 'transparent',
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => handleSelect(item.typeFilter)}
              >
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={22}
                  color={isActive ? c : t.colors.textMuted}
                />
                <AppText
                  weight={isActive ? 'semibold' : 'regular'}
                  color={isActive ? c : t.colors.text}
                  style={{ flex: 1, marginLeft: t.spacing.sm }}
                >
                  {item.label}
                </AppText>
                {isActive && (
                  <View
                    style={[
                      styles.activeDot,
                      { backgroundColor: c, borderRadius: t.radius.pill },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <AppDivider spacing="sm" />

        {/* Add habit button */}
        <TouchableOpacity
          style={[
            styles.addBtn,
            {
              marginHorizontal: t.spacing.md,
              paddingVertical: t.spacing.sm,
              paddingHorizontal: t.spacing.md,
              borderRadius: t.radius.md,
              borderColor: t.colors.border,
            },
          ]}
          activeOpacity={0.7}
          onPress={() => {
            onAddHabit();
            onClose();
          }}
        >
          <MaterialCommunityIcons
            name="plus-circle-outline"
            size={20}
            color={t.colors.accent}
          />
          <AppText
            weight="medium"
            color={t.colors.accent}
            style={{ marginLeft: t.spacing.sm }}
          >
            Add Habit
          </AppText>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    paddingTop: 56,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
  },
  menu: { paddingHorizontal: 8, paddingVertical: 4 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeDot: { width: 6, height: 6 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
