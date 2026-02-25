import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { TaskFilters } from '@/api/types';
import { Label, Project } from '@/types';
import { useAppTheme } from '@/theme';

// Convenience date-range presets that map to backend filter params
type DatePreset = 'today' | 'overdue' | 'upcoming';
type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'title';

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'upcoming', label: 'Upcoming' },
];

const PRIORITY_OPTIONS = [
  { value: 1, label: 'P1' },
  { value: 2, label: 'P2' },
  { value: 3, label: 'P3' },
  { value: 4, label: 'P4' },
];

const SORT_OPTIONS: { value: SortOption; icon: string; label: string }[] = [
  { value: 'dueDate', icon: 'sort-calendar-ascending', label: 'Date' },
  { value: 'priority', icon: 'flag-outline', label: 'Priority' },
  { value: 'createdAt', icon: 'clock-outline', label: 'Created' },
  { value: 'title', icon: 'sort-alphabetical-ascending', label: 'Name' },
];

type Props = {
  filters: TaskFilters;
  sortBy?: SortOption;
  projects?: Project[];
  labels?: Label[];
  onChange: (f: TaskFilters) => void;
  onSortChange?: (s: SortOption) => void;
};

export const FilterBar = ({
  filters,
  sortBy,
  projects = [],
  labels = [],
  onChange,
  onSortChange,
}: Props) => {
  const t = useAppTheme();
  const toggleDate = (preset: DatePreset) => {
    const active = Boolean(filters[preset]);
    onChange({
      ...filters,
      today: undefined,
      overdue: undefined,
      upcoming: undefined,
      ...(active ? {} : { [preset]: true }),
    });
  };

  const toggleCompleted = () => {
    if (filters.completed) return onChange({ ...filters, completed: undefined, notCompleted: undefined });
    if (filters.notCompleted) return onChange({ ...filters, notCompleted: undefined, completed: true });
    onChange({ ...filters, notCompleted: true });
  };

  const completedLabel = filters.completed
    ? 'Completed'
    : filters.notCompleted
    ? 'Open'
    : 'All';

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.sm, gap: t.spacing.sm },
      ]}
    >
      {/* Sort buttons */}
      {onSortChange &&
        SORT_OPTIONS.map(({ value, icon, label }) => (
          <Chip
            key={`sort-${value}`}
            label={label}
            icon={icon}
            active={sortBy === value}
            onPress={() => onSortChange(value)}
          />
        ))}

      {/* Separator */}
      {onSortChange && (
        <View style={[styles.sep, { backgroundColor: t.colors.border }]} />
      )}

      {/* Date presets */}
      {DATE_PRESETS.map(({ value, label }) => (
        <Chip
          key={value}
          label={label}
          active={Boolean(filters[value as keyof typeof filters])}
          onPress={() => toggleDate(value)}
        />
      ))}

      {/* Completion toggle */}
      <Chip
        label={completedLabel}
        active={Boolean(filters.completed || filters.notCompleted)}
        onPress={toggleCompleted}
      />

      {/* Priority */}
      {PRIORITY_OPTIONS.map(({ value, label }) => (
        <Chip
          key={value}
          label={label}
          active={filters.priority === value}
          onPress={() =>
            onChange({ ...filters, priority: filters.priority === value ? undefined : value })
          }
          color={value === 1 ? t.colors.danger : value === 2 ? t.colors.warning : undefined}
        />
      ))}

      {/* Projects */}
      {projects.map((p, i) => (
        <Chip
          key={p.id ?? `proj-${i}`}
          label={p.name}
          active={filters.projectId === p.id}
          color={p.color ?? undefined}
          onPress={() =>
            onChange({ ...filters, projectId: filters.projectId === p.id ? undefined : p.id })
          }
        />
      ))}

      {/* Labels */}
      {labels.map((l, i) => (
        <Chip
          key={l.id ?? `lbl-${i}`}
          label={l.name}
          active={filters.labelId === l.id}
          color={l.color ?? undefined}
          onPress={() =>
            onChange({ ...filters, labelId: filters.labelId === l.id ? undefined : l.id })
          }
        />
      ))}
    </ScrollView>
  );
};

const Chip = ({
  label,
  active,
  onPress,
  color,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  color?: string;
  icon?: string;
}) => {
  const t = useAppTheme();
  const accentColor = color ?? t.colors.accent;
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          borderColor: active ? accentColor : t.colors.border,
          borderRadius: t.radius.pill,
          paddingHorizontal: t.spacing.sm,
          paddingVertical: t.spacing.xs,
        },
        active && { backgroundColor: accentColor + '22' },
      ]}
      onPress={onPress}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon as any}
          size={12}
          color={active ? accentColor : t.colors.textMuted}
        />
      )}
      {color && !icon && (
        <View style={[styles.colorDot, { backgroundColor: color }]} />
      )}
      <AppText
        size="small"
        color={active ? accentColor : t.colors.textMuted}
      >
        {label}
      </AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  container: { flexDirection: 'row', alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 4,
  },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  sep: { width: StyleSheet.hairlineWidth, height: 20, marginHorizontal: 4 },
});
