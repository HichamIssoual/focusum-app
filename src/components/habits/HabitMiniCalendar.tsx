/**
 * HabitMiniCalendar — compact monthly heatmap calendar for the Habit section.
 *
 * Shows a 7-column month grid between the weekly strip and the habit list.
 * Each day cell displays heatmap intensity based on habit completion ratio.
 * Supports tap (select day) and long-press (tooltip with streak/completion).
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isSameDay,
  isSameMonth,
  isToday as isDateToday,
  startOfMonth,
  subMonths,
} from 'date-fns';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';
import { HabitDueItem } from '@/types';

// ─────────────────────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────────────────────

export interface DaySummary {
  date: Date;
  total: number;
  completed: number;
  /** 0–1 overall ratio */
  ratio: number;
}

interface Props {
  /** Currently selected date (controlled) */
  selectedDate: Date;
  /** Called when the user taps a day cell */
  onDateSelect: (date: Date) => void;
  /**
   * Map of ISO date string → due items for that date.
   * Provided by the parent screen to compute heatmap.
   */
  dueSummaries: Record<string, DaySummary>;
  /** Called when the visible month changes (navigation or today-tap). */
  onMonthChange?: (month: Date) => void;
}

// ─────────────────────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────────────────────

const DOW_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const CELL_SIZE = 28;
const ROW_GAP = 4;
const ANIMATION_MS = 220;

/** Convert JS getDay (0=Sun) to Monday-first index (0=Mon). */
const mondayIndex = (d: Date) => ((getDay(d) + 6) % 7);

// ─────────────────────────────────────────────────────────────
//  Heatmap helpers
// ─────────────────────────────────────────────────────────────

const heatOpacity = (ratio: number): number => {
  if (ratio <= 0) return 0;
  if (ratio <= 0.33) return 0.15;
  if (ratio <= 0.66) return 0.35;
  if (ratio < 1) return 0.6;
  return 0.85;
};

// ─────────────────────────────────────────────────────────────
//  Tooltip
// ─────────────────────────────────────────────────────────────

interface TooltipData {
  date: Date;
  completed: number;
  total: number;
  x: number;
  y: number;
}

const DayTooltip = ({
  data,
  visible,
  onDismiss,
}: {
  data: TooltipData | null;
  visible: boolean;
  onDismiss: () => void;
}) => {
  const t = useAppTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useMemo(() => {
    if (visible) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible || !data) return null;

  const screenW = Dimensions.get('window').width;
  const tooltipW = 160;
  let left = data.x - tooltipW / 2;
  if (left < 16) left = 16;
  if (left + tooltipW > screenW - 16) left = screenW - 16 - tooltipW;

  return (
    <Modal transparent visible={visible} statusBarTranslucent onRequestClose={onDismiss}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss}>
        <Animated.View
          style={[
            tooltipStyles.card,
            {
              backgroundColor: t.colors.surfaceHigh,
              borderColor: t.colors.borderStrong,
              borderRadius: t.radius.md,
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [4, 0],
                  }),
                },
              ],
              left,
              top: data.y - 68,
            },
          ]}
        >
          <AppText size="small" weight="semibold">
            {format(data.date, 'MMM d')}
          </AppText>
          <View style={[tooltipStyles.divider, { backgroundColor: t.colors.border }]} />
          <View style={tooltipStyles.row}>
            <MaterialCommunityIcons
              name="check-circle-outline"
              size={12}
              color={t.colors.success}
            />
            <AppText size="micro" muted>
              {data.completed} / {data.total} habits
            </AppText>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const tooltipStyles = StyleSheet.create({
  card: {
    position: 'absolute',
    minWidth: 140,
    maxWidth: 200,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    gap: 3,
  },
  divider: { height: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});

// ─────────────────────────────────────────────────────────────
//  Day Cell
// ─────────────────────────────────────────────────────────────

interface DayCellProps {
  date: Date;
  ratio: number;
  isToday: boolean;
  isSelected: boolean;
  isFuture: boolean;
  heatColor: string;
  onPress: () => void;
  onLongPress: (x: number, y: number) => void;
  columnWidth: number;
}

const DayCell = ({
  date,
  ratio,
  isToday,
  isSelected,
  isFuture,
  heatColor,
  onPress,
  onLongPress,
  columnWidth,
}: DayCellProps) => {
  const t = useAppTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const cellRef = useRef<View>(null);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 1.12,
      damping: 15,
      stiffness: 150,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      damping: 15,
      stiffness: 150,
      useNativeDriver: true,
    }).start();
  };

  const handleLongPress = () => {
    cellRef.current?.measureInWindow((x, y) => {
      onLongPress(x + CELL_SIZE / 2, y);
    });
  };

  // Determine background
  let bgColor = 'transparent';
  if (isToday && ratio >= 1) {
    bgColor = t.colors.success;
  } else if (isToday) {
    bgColor = t.colors.accent;
  } else if (ratio > 0 && !isFuture) {
    bgColor = heatColor;
  }

  const opacity = isToday ? 1 : heatOpacity(ratio);

  // Text color
  let textColor = isFuture
    ? t.colors.textSubtle + '66'
    : t.colors.textSubtle;
  if (isToday || (ratio > 0 && opacity >= 0.35)) {
    textColor = t.colors.text;
  }

  return (
    <View
      ref={cellRef}
      style={{ width: columnWidth, alignItems: 'center', height: CELL_SIZE + ROW_GAP }}
    >
      <Pressable
        onPress={isFuture ? undefined : onPress}
        onPressIn={isFuture ? undefined : handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={isFuture ? undefined : handleLongPress}
        delayLongPress={400}
        disabled={isFuture}
      >
        <Animated.View
          style={[
            cellStyles.circle,
            {
              backgroundColor: isToday ? bgColor : `${bgColor}`,
              opacity: isToday ? 1 : undefined,
              transform: [{ scale: scaleAnim }],
            },
            !isToday && ratio > 0 && !isFuture && { opacity },
            isSelected && !isToday && {
              borderWidth: 1.5,
              borderColor: t.colors.accent,
              backgroundColor: t.colors.surfaceHigh,
            },
          ]}
        >
          <AppText
            size="micro"
            weight="semibold"
            color={textColor}
          >
            {format(date, 'd')}
          </AppText>
        </Animated.View>
      </Pressable>
    </View>
  );
};

const cellStyles = StyleSheet.create({
  circle: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: CELL_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ─────────────────────────────────────────────────────────────
//  Month Header
// ─────────────────────────────────────────────────────────────

interface MonthHeaderProps {
  month: Date;
  onPrev: () => void;
  onNext: () => void;
  onTodayTap: () => void;
  showTodayDot: boolean;
}

const MonthHeader = ({
  month,
  onPrev,
  onNext,
  onTodayTap,
  showTodayDot,
}: MonthHeaderProps) => {
  const t = useAppTheme();
  return (
    <View style={headerStyles.container}>
      <TouchableOpacity
        onPress={onPrev}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={{ minWidth: t.touch.min, minHeight: t.touch.min, alignItems: 'center', justifyContent: 'center' }}
      >
        <MaterialCommunityIcons
          name="chevron-left"
          size={20}
          color={t.colors.accent}
        />
      </TouchableOpacity>

      <AppText weight="semibold" size="body">
        {format(month, 'MMMM yyyy')}
      </AppText>

      <View style={headerStyles.rightGroup}>
        <TouchableOpacity
          onPress={onNext}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ minWidth: t.touch.min, minHeight: t.touch.min, alignItems: 'center', justifyContent: 'center' }}
        >
          <MaterialCommunityIcons
            name="chevron-right"
            size={20}
            color={t.colors.accent}
          />
        </TouchableOpacity>

        {showTodayDot && (
          <TouchableOpacity
            onPress={onTodayTap}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <View
              style={[
                headerStyles.todayDot,
                { backgroundColor: t.colors.accent },
              ]}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const headerStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

// ─────────────────────────────────────────────────────────────
//  Day-of-week labels
// ─────────────────────────────────────────────────────────────

const DayOfWeekLabels = ({ columnWidth }: { columnWidth: number }) => {
  const t = useAppTheme();
  return (
    <View style={dowStyles.row}>
      {DOW_LABELS.map((label, i) => (
        <View key={i} style={{ width: columnWidth, alignItems: 'center' }}>
          <AppText size="micro" weight="medium" color={t.colors.textMuted}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
};

const dowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingBottom: 4,
  },
});

// ─────────────────────────────────────────────────────────────
//  Main Component
// ─────────────────────────────────────────────────────────────

export const HabitMiniCalendar = ({
  selectedDate,
  onDateSelect,
  dueSummaries,
  onMonthChange,
}: Props) => {
  const t = useAppTheme();
  const [currentMonth, setCurrentMonth] = useState(
    startOfMonth(selectedDate),
  );
  const [containerWidth, setContainerWidth] = useState(
    Dimensions.get('window').width - t.spacing.md * 2,
  );
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Tooltip state
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  // Debounce nav
  const navLockRef = useRef(false);

  const columnWidth = containerWidth / 7;

  const today = new Date();
  const isCurrentMonth = isSameMonth(currentMonth, today);

  // Build grid days
  const gridDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Leading empty slots (Monday-first)
    const leadingBlanks = mondayIndex(monthStart);

    return { days, leadingBlanks };
  }, [currentMonth]);

  // Month navigation
  const navigateMonth = useCallback(
    (direction: 1 | -1) => {
      if (navLockRef.current) return;
      navLockRef.current = true;

      const nextMonth =
        direction === 1
          ? addMonths(currentMonth, 1)
          : subMonths(currentMonth, 1);

      // Cross-fade animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: ANIMATION_MS / 2,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: direction * -16,
          duration: ANIMATION_MS / 2,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentMonth(nextMonth);
        onMonthChange?.(nextMonth);
        slideAnim.setValue(direction * 16);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: ANIMATION_MS / 2,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: ANIMATION_MS / 2,
            useNativeDriver: true,
          }),
        ]).start(() => {
          navLockRef.current = false;
        });
      });
    },
    [currentMonth, fadeAnim, slideAnim],
  );

  const handleTodayTap = useCallback(() => {
    const m = startOfMonth(today);
    setCurrentMonth(m);
    onMonthChange?.(m);
    onDateSelect(today);
  }, [onDateSelect, onMonthChange]);

  const handleDayLongPress = useCallback(
    (date: Date, x: number, y: number) => {
      const key = format(date, 'yyyy-MM-dd');
      const summary = dueSummaries[key];
      setTooltip({
        date,
        completed: summary?.completed ?? 0,
        total: summary?.total ?? 0,
        x,
        y,
      });
      setTooltipVisible(true);
    },
    [dueSummaries],
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  // Build rows
  const rows = useMemo(() => {
    const { days, leadingBlanks } = gridDays;
    const allSlots: (Date | null)[] = [
      ...Array(leadingBlanks).fill(null),
      ...days,
    ];
    const result: (Date | null)[][] = [];
    for (let i = 0; i < allSlots.length; i += 7) {
      result.push(allSlots.slice(i, i + 7));
    }
    // Pad last row
    const lastRow = result[result.length - 1];
    while (lastRow.length < 7) lastRow.push(null);
    return result;
  }, [gridDays]);

  return (
    <View
      style={[
        calendarStyles.container,
        {
          paddingHorizontal: t.spacing.md,
          marginTop: t.spacing.sm,
          marginBottom: t.spacing.sm,
        },
      ]}
      onLayout={handleLayout}
    >
      {/* Month header */}
      <MonthHeader
        month={currentMonth}
        onPrev={() => navigateMonth(-1)}
        onNext={() => navigateMonth(1)}
        onTodayTap={handleTodayTap}
        showTodayDot={!isCurrentMonth}
      />

      {/* Day-of-week labels */}
      <DayOfWeekLabels columnWidth={columnWidth} />

      {/* Calendar grid */}
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }],
        }}
      >
        {rows.map((row, rowIdx) => (
          <View key={rowIdx} style={calendarStyles.row}>
            {row.map((day, colIdx) => {
              if (!day) {
                return (
                  <View
                    key={`blank-${colIdx}`}
                    style={{ width: columnWidth, height: CELL_SIZE + ROW_GAP }}
                  />
                );
              }
              const key = format(day, 'yyyy-MM-dd');
              const summary = dueSummaries[key];
              const ratio = summary?.ratio ?? 0;
              const isFuture = isAfter(day, today) && !isSameDay(day, today);
              const isToday = isDateToday(day);
              const isSelected = isSameDay(day, selectedDate);

              return (
                <DayCell
                  key={key}
                  date={day}
                  ratio={isFuture ? 0 : ratio}
                  isToday={isToday}
                  isSelected={isSelected}
                  isFuture={isFuture}
                  heatColor={t.colors.accent}
                  onPress={() => onDateSelect(day)}
                  onLongPress={(x, y) => handleDayLongPress(day, x, y)}
                  columnWidth={columnWidth}
                />
              );
            })}
          </View>
        ))}
      </Animated.View>

      {/* Empty-month message */}
      {Object.keys(dueSummaries).length === 0 && (
        <AppText
          size="small"
          muted
          align="center"
          style={{ paddingVertical: t.spacing.xs }}
        >
          No habit data for this month
        </AppText>
      )}

      {/* Tooltip */}
      <DayTooltip
        data={tooltip}
        visible={tooltipVisible}
        onDismiss={() => setTooltipVisible(false)}
      />
    </View>
  );
};

const calendarStyles = StyleSheet.create({
  container: {},
  row: {
    flexDirection: 'row',
  },
});
