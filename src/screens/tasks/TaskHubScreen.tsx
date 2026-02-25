/**
 * TaskHubScreen — comprehensive task management screen
 *
 * Layout:
 *   • Slide-in drawer sidebar: profile, nav filters, projects, labels
 *   • Top bar: hamburger, search field, add-task button
 *   • SectionList: tasks grouped by Overdue / Today / Tomorrow / Upcoming / Someday
 *   • Empty state with illustration + CTA
 *   • FAB for quick task creation
 *
 * Uses Focusum dark-first design system via useAppTheme().
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NotificationBell } from '@/components/app/NotificationBell';
import { isToday, isTomorrow, isPast, parseISO, isValid } from 'date-fns';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppFAB } from '@/components/ui/AppFAB';
import { PriorityBadge } from '@/components/app/PriorityBadge';
import { LabelBadge } from '@/components/app/LabelBadge';
import { ProjectBadge } from '@/components/app/ProjectBadge';
import { useAuth } from '@/hooks/useAuth';
import {
  useDeleteTask,
  useDuplicateTask,
  useLabels,
  useProjects,
  useTasks,
  useToggleTask,
} from '@/hooks/useTasks';
import { TaskFilters } from '@/api/types';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { formatDate } from '@/utils/date';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';
import { Label, Project, Task } from '@/types';

// ─────────────────────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────────────────────

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = SCREEN_WIDTH * 0.78;

type NavItem = {
  key: string;
  label: string;
  icon: string;
  filter: Partial<TaskFilters>;
};

const NAV_ITEMS: NavItem[] = [
  {
    key: 'inbox',
    label: 'Inbox',
    icon: 'inbox',
    filter: { notCompleted: true },
  },
  {
    key: 'today',
    label: 'Today',
    icon: 'calendar-today',
    filter: { today: true, notCompleted: true },
  },
  {
    key: 'upcoming',
    label: 'Upcoming',
    icon: 'calendar-arrow-right',
    filter: { upcoming: true, notCompleted: true },
  },
  {
    key: 'overdue',
    label: 'Overdue',
    icon: 'alert-circle-outline',
    filter: { overdue: true, notCompleted: true },
  },
];

type TaskSection = {
  title: string;
  icon: string;
  iconColor: string;
  data: Task[];
};

// ─────────────────────────────────────────────────────────────
//  Sidebar Drawer
// ─────────────────────────────────────────────────────────────

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  activeNav: string;
  onNavSelect: (item: NavItem) => void;
  projects: Project[];
  labels: Label[];
  onProjectSelect: (id: string | undefined) => void;
  onLabelSelect: (id: string | undefined) => void;
  selectedProjectId?: string;
  selectedLabelId?: string;
  onAddProject: () => void;
  onAddLabel: () => void;
}

const SidebarDrawer = ({
  visible,
  onClose,
  activeNav,
  onNavSelect,
  projects,
  labels,
  onProjectSelect,
  onLabelSelect,
  selectedProjectId,
  selectedLabelId,
  onAddProject,
  onAddLabel,
}: SidebarProps) => {
  const t = useAppTheme();
  const { user } = useAuth();
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const animateIn = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0.5,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, backdropAnim]);

  const animateOut = useCallback(
    (cb?: () => void) => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start(() => cb?.());
    },
    [slideAnim, backdropAnim],
  );

  const handleClose = useCallback(() => {
    animateOut(onClose);
  }, [animateOut, onClose]);

  // Animate when visible changes
  useMemo(() => {
    if (visible) {
      slideAnim.setValue(-DRAWER_WIDTH);
      backdropAnim.setValue(0);
      requestAnimationFrame(() => animateIn());
    }
  }, [visible]);

  if (!visible) return null;

  const initials = (user?.fullName ?? user?.username ?? 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Modal
      transparent
      visible={visible}
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      {/* Backdrop */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: '#000', opacity: backdropAnim },
        ]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          sidebarStyles.drawer,
          {
            width: DRAWER_WIDTH,
            backgroundColor: t.colors.surface,
            borderRightColor: t.colors.border,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {/* ── Profile ── */}
        <View
          style={[
            sidebarStyles.profile,
            { borderBottomColor: t.colors.border },
          ]}
        >
          <View
            style={[
              sidebarStyles.avatar,
              { backgroundColor: t.colors.accent + '33' },
            ]}
          >
            <AppText size="subheading" weight="bold" color={t.colors.accent}>
              {initials}
            </AppText>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText weight="semibold" numberOfLines={1}>
              {user?.fullName ?? user?.username ?? 'User'}
            </AppText>
            <AppText size="small" muted numberOfLines={1}>
              {user?.email ?? ''}
            </AppText>
          </View>
        </View>

        {/* ── Navigation ── */}
        <View style={[sidebarStyles.section, { paddingTop: t.spacing.md }]}>
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  onNavSelect(item);
                  handleClose();
                }}
                style={[
                  sidebarStyles.navItem,
                  {
                    borderRadius: t.radius.md,
                    paddingHorizontal: t.spacing.md,
                    paddingVertical: t.spacing.sm + 2,
                  },
                  active && { backgroundColor: t.colors.accent + '18' },
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={20}
                  color={active ? t.colors.accent : t.colors.textMuted}
                />
                <AppText
                  weight={active ? 'semibold' : 'regular'}
                  color={active ? t.colors.accent : t.colors.text}
                >
                  {item.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Divider ── */}
        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: t.colors.border,
            marginVertical: t.spacing.sm,
            marginHorizontal: t.spacing.md,
          }}
        />

        {/* ── Projects ── */}
        <View style={sidebarStyles.section}>
          <View style={sidebarStyles.sectionHeaderRow}>
            <AppText size="small" weight="semibold" muted>
              PROJECTS
            </AppText>
            <TouchableOpacity
              onPress={() => {
                handleClose();
                onAddProject();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name="plus"
                size={18}
                color={t.colors.accent}
              />
            </TouchableOpacity>
          </View>
          {projects
            .filter((p) => !p.isArchived)
            .map((project) => {
              const active = selectedProjectId === project.id;
              return (
                <TouchableOpacity
                  key={project.id}
                  onPress={() => {
                    onProjectSelect(active ? undefined : project.id);
                    handleClose();
                  }}
                  style={[
                    sidebarStyles.navItem,
                    {
                      borderRadius: t.radius.md,
                      paddingHorizontal: t.spacing.md,
                      paddingVertical: t.spacing.sm,
                    },
                    active && {
                      backgroundColor:
                        (project.color ?? t.colors.accent) + '18',
                    },
                  ]}
                >
                  <View
                    style={[
                      sidebarStyles.colorDot,
                      {
                        backgroundColor: project.color ?? t.colors.accent,
                      },
                    ]}
                  />
                  <AppText
                    numberOfLines={1}
                    weight={active ? 'semibold' : 'regular'}
                    color={
                      active
                        ? (project.color ?? t.colors.accent)
                        : t.colors.text
                    }
                    style={{ flex: 1 }}
                  >
                    {project.name}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          {projects.filter((p) => !p.isArchived).length === 0 && (
            <AppText
              size="small"
              muted
              style={{ paddingHorizontal: t.spacing.md }}
            >
              No projects yet
            </AppText>
          )}
        </View>

        {/* ── Divider ── */}
        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: t.colors.border,
            marginVertical: t.spacing.sm,
            marginHorizontal: t.spacing.md,
          }}
        />

        {/* ── Labels ── */}
        <View style={sidebarStyles.section}>
          <View style={sidebarStyles.sectionHeaderRow}>
            <AppText size="small" weight="semibold" muted>
              LABELS
            </AppText>
            <TouchableOpacity
              onPress={() => {
                handleClose();
                onAddLabel();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name="plus"
                size={18}
                color={t.colors.accent}
              />
            </TouchableOpacity>
          </View>
          <View style={sidebarStyles.labelsWrap}>
            {labels.map((label) => {
              const active = selectedLabelId === label.id;
              return (
                <TouchableOpacity
                  key={label.id}
                  onPress={() => {
                    onLabelSelect(active ? undefined : label.id);
                    handleClose();
                  }}
                  style={[
                    sidebarStyles.labelChip,
                    {
                      borderColor: active
                        ? (label.color ?? t.colors.accent)
                        : t.colors.border,
                      borderRadius: t.radius.pill,
                      paddingHorizontal: t.spacing.sm,
                      paddingVertical: t.spacing.xs,
                    },
                    active && {
                      backgroundColor:
                        (label.color ?? t.colors.accent) + '22',
                    },
                  ]}
                >
                  <View
                    style={[
                      sidebarStyles.labelDot,
                      {
                        backgroundColor: label.color ?? t.colors.accent,
                      },
                    ]}
                  />
                  <AppText
                    size="small"
                    color={
                      active
                        ? (label.color ?? t.colors.accent)
                        : t.colors.textMuted
                    }
                  >
                    {label.name}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
          {labels.length === 0 && (
            <AppText
              size="small"
              muted
              style={{ paddingHorizontal: t.spacing.md }}
            >
              No labels yet
            </AppText>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
};

const sidebarStyles = StyleSheet.create({
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRightWidth: 1,
    paddingTop: 52,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: 2, paddingHorizontal: 8 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorDot: { width: 10, height: 10, borderRadius: 5 },
  labelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 8,
  },
  labelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  labelDot: { width: 8, height: 8, borderRadius: 4 },
});

// ─────────────────────────────────────────────────────────────
//  Search Header
// ─────────────────────────────────────────────────────────────

interface SearchHeaderProps {
  query: string;
  onChangeQuery: (q: string) => void;
  onMenuPress: () => void;
  onAddTask: () => void;
}

const SearchHeader = ({
  query,
  onChangeQuery,
  onMenuPress,
  onAddTask,
}: SearchHeaderProps) => {
  const t = useAppTheme();
  return (
    <View
      style={[
        searchStyles.container,
        {
          backgroundColor: t.colors.surface,
          borderBottomColor: t.colors.border,
          paddingHorizontal: t.spacing.md,
          paddingVertical: t.spacing.sm,
          gap: t.spacing.sm,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onMenuPress}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={{ padding: t.spacing.xs }}
      >
        <MaterialCommunityIcons name="menu" size={24} color={t.colors.text} />
      </TouchableOpacity>

      <View
        style={[
          searchStyles.inputWrap,
          {
            backgroundColor: t.colors.surfaceAlt,
            borderColor: t.colors.border,
            borderRadius: t.radius.md,
            paddingHorizontal: t.spacing.sm,
          },
        ]}
      >
        <MaterialCommunityIcons
          name="magnify"
          size={18}
          color={t.colors.textSubtle}
        />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Search tasks\u2026"
          placeholderTextColor={t.colors.textSubtle}
          style={[
            searchStyles.input,
            { color: t.colors.text, fontSize: t.typography.body },
          ]}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => onChangeQuery('')}>
            <MaterialCommunityIcons
              name="close-circle"
              size={16}
              color={t.colors.textSubtle}
            />
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        onPress={onAddTask}
        activeOpacity={0.8}
        style={[
          searchStyles.addBtn,
          {
            backgroundColor: t.colors.accent,
            borderRadius: t.radius.md,
          },
        ]}
      >
        <MaterialCommunityIcons name="plus" size={20} color="#fff" />
      </TouchableOpacity>

      <NotificationBell tintColor={t.colors.text} />
    </View>
  );
};

const searchStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingTop: 48,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderWidth: 1,
    gap: 6,
  },
  input: { flex: 1, height: 40 },
  addBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ─────────────────────────────────────────────────────────────
//  Enhanced Task Item
// ─────────────────────────────────────────────────────────────

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  projectColor?: string;
  projectName?: string;
}

const TaskItem = ({
  task,
  onPress,
  onToggle,
  onEdit,
  onDelete,
  onDuplicate,
  projectColor,
  projectName,
}: TaskItemProps) => {
  const t = useAppTheme();

  const showOptions = () => {
    Alert.alert(task.title, undefined, [
      { text: 'Edit', onPress: onEdit },
      { text: 'Duplicate', onPress: onDuplicate },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const subtaskTotal =
    (task as any).subtasks?.length ?? task.subtaskCount ?? 0;
  const subtaskDone =
    (task as any).subtasks?.filter((s: any) => s.isCompleted).length ?? 0;

  return (
    <AppCard
      onPress={onPress}
      accentColor={projectColor}
      accentSide={!!projectColor}
      style={{ paddingVertical: t.spacing.sm }}
    >
      <View style={itemStyles.row}>
        {/* Checkbox */}
        <TouchableOpacity
          onPress={onToggle}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={[
            itemStyles.check,
            { minWidth: t.touch.min, minHeight: t.touch.min },
          ]}
        >
          <MaterialCommunityIcons
            name={task.isCompleted ? 'check-circle' : 'circle-outline'}
            size={22}
            color={
              task.isCompleted ? t.colors.success : t.colors.borderStrong
            }
          />
        </TouchableOpacity>

        {/* Content */}
        <View style={itemStyles.body}>
          <AppText
            weight="medium"
            numberOfLines={2}
            color={task.isCompleted ? t.colors.textSubtle : t.colors.text}
            style={task.isCompleted ? itemStyles.strike : undefined}
          >
            {task.title}
          </AppText>

          {task.description && !task.isCompleted ? (
            <AppText size="small" muted numberOfLines={1}>
              {task.description}
            </AppText>
          ) : null}

          <View style={itemStyles.meta}>
            <PriorityBadge priority={task.priority} />

            {task.labels?.map((l) => (
              <LabelBadge key={l.id} name={l.name} color={l.color} />
            ))}

            {projectName && (
              <ProjectBadge
                name={projectName}
                color={projectColor ?? null}
              />
            )}

            {task.dueDate && (
              <View style={itemStyles.chip}>
                <MaterialCommunityIcons
                  name="calendar-outline"
                  size={11}
                  color={t.colors.textMuted}
                />
                <AppText size="micro" color={t.colors.textMuted}>
                  {formatDate(task.dueDate)}
                </AppText>
              </View>
            )}

            {subtaskTotal > 0 && (
              <View style={itemStyles.chip}>
                <MaterialCommunityIcons
                  name="format-list-checks"
                  size={11}
                  color={t.colors.textSubtle}
                />
                <AppText size="micro" subtle>
                  {subtaskDone}/{subtaskTotal}
                </AppText>
              </View>
            )}

            {task.recurrenceRule ? (
              <MaterialCommunityIcons
                name="repeat"
                size={12}
                color={t.colors.textSubtle}
              />
            ) : null}

            {task.estimatedPomodoros != null &&
            task.estimatedPomodoros > 0 ? (
              <View style={itemStyles.chip}>
                <MaterialCommunityIcons
                  name="timer-outline"
                  size={11}
                  color={t.colors.textSubtle}
                />
                <AppText size="micro" subtle>
                  {task.estimatedPomodoros}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        {/* Options menu */}
        <TouchableOpacity
          onPress={showOptions}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ padding: t.spacing.xs }}
        >
          <MaterialCommunityIcons
            name="dots-vertical"
            size={20}
            color={t.colors.textSubtle}
          />
        </TouchableOpacity>
      </View>
    </AppCard>
  );
};

const itemStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  check: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4 },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  strike: { textDecorationLine: 'line-through' },
});

// ─────────────────────────────────────────────────────────────
//  Empty State
// ─────────────────────────────────────────────────────────────

const TasksEmptyState = ({
  onCreateTask,
}: {
  onCreateTask: () => void;
}) => {
  const t = useAppTheme();
  return (
    <View
      style={[
        emptyStyles.container,
        { padding: t.spacing.xl, gap: t.spacing.md },
      ]}
    >
      <View
        style={[
          emptyStyles.iconCircle,
          { backgroundColor: t.colors.surfaceAlt },
        ]}
      >
        <MaterialCommunityIcons
          name="emoticon-sad-outline"
          size={48}
          color={t.colors.textSubtle}
        />
      </View>
      <AppText size="subheading" weight="semibold" align="center">
        No tasks for today!
      </AppText>
      <AppText muted align="center">
        Start by creating your first task and take control of your day.
      </AppText>
      <AppButton
        label="Create Task"
        onPress={onCreateTask}
        icon={<MaterialCommunityIcons name="plus" size={18} color="#fff" />}
        style={{ marginTop: t.spacing.sm }}
      />
    </View>
  );
};

const emptyStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});

// ─────────────────────────────────────────────────────────────
//  Section Header
// ─────────────────────────────────────────────────────────────

const TaskSectionHeader = ({
  title,
  icon,
  iconColor,
  count,
}: {
  title: string;
  icon: string;
  iconColor: string;
  count: number;
}) => {
  const t = useAppTheme();
  return (
    <View
      style={[
        sectionStyles.header,
        {
          backgroundColor: t.colors.background,
          borderBottomColor: t.colors.border,
          paddingVertical: t.spacing.sm,
          marginBottom: t.spacing.xs,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={16}
        color={iconColor}
      />
      <AppText weight="semibold" color={iconColor}>
        {title}
      </AppText>
      <View
        style={[
          sectionStyles.countBadge,
          {
            backgroundColor: iconColor + '22',
            borderRadius: t.radius.pill,
          },
        ]}
      >
        <AppText size="micro" weight="semibold" color={iconColor}>
          {count}
        </AppText>
      </View>
    </View>
  );
};

const sectionStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 2,
  },
});

// ─────────────────────────────────────────────────────────────
//  Main Screen
// ─────────────────────────────────────────────────────────────

export const TaskHubScreen = () => {
  const t = useAppTheme();
  const navigation =
    useNavigation<
      NativeStackNavigationProp<TasksStackParamList, 'TasksList'>
    >();

  // ── State ──────────────────────────────────────────────
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<TaskFilters>({
    limit: 100,
    notCompleted: true,
  });

  // ── Data ───────────────────────────────────────────────
  const { data, isFetching, refetch } = useTasks(filters);
  const { data: projects = [] } = useProjects();
  const { data: labels = [] } = useLabels();
  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const duplicateTask = useDuplicateTask();

  // ── Derived project map ────────────────────────────────
  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects],
  );

  // ── Hide default header ────────────────────────────────
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // ── Handlers ───────────────────────────────────────────
  const handleNavSelect = (item: NavItem) => {
    setActiveNav(item.key);
    setFilters({ ...item.filter, limit: 100 });
  };

  const handleProjectFilter = (id: string | undefined) => {
    setFilters((prev) => ({ ...prev, projectId: id }));
  };

  const handleLabelFilter = (id: string | undefined) => {
    setFilters((prev) => ({ ...prev, labelId: id }));
  };

  const handleDelete = (taskId: string) => {
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask.mutateAsync(taskId);
          } catch (e) {
            Alert.alert('Error', parseError(e));
          }
        },
      },
    ]);
  };

  const handleDuplicate = (taskId: string) => {
    Alert.alert('Duplicate task?', 'A copy will be created.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Duplicate',
        onPress: async () => {
          try {
            await duplicateTask.mutateAsync(taskId);
          } catch (e) {
            Alert.alert('Error', parseError(e));
          }
        },
      },
    ]);
  };

  const navigateToAddTask = () => navigation.navigate('TaskForm', {});

  // ── Group tasks into sections ──────────────────────────
  const sections: TaskSection[] = useMemo(() => {
    let tasks = [...(data?.items ?? [])];

    // Client-side search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      tasks = tasks.filter(
        (tk) =>
          tk.title.toLowerCase().includes(q) ||
          tk.description?.toLowerCase().includes(q) ||
          tk.labels?.some((l) => l.name.toLowerCase().includes(q)),
      );
    }

    // Sort by due date (nulls last), then priority
    tasks.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return a.priority - b.priority;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const cmp = a.dueDate.localeCompare(b.dueDate);
      return cmp !== 0 ? cmp : a.priority - b.priority;
    });

    const overdue: Task[] = [];
    const today: Task[] = [];
    const tomorrow: Task[] = [];
    const upcoming: Task[] = [];
    const someday: Task[] = [];

    for (const task of tasks) {
      if (!task.dueDate) {
        someday.push(task);
        continue;
      }
      const d = parseISO(task.dueDate);
      if (!isValid(d)) {
        someday.push(task);
        continue;
      }
      if (isToday(d)) {
        today.push(task);
      } else if (isTomorrow(d)) {
        tomorrow.push(task);
      } else if (isPast(d) && !task.isCompleted) {
        overdue.push(task);
      } else {
        upcoming.push(task);
      }
    }

    const result: TaskSection[] = [];
    if (overdue.length > 0)
      result.push({
        title: 'Overdue',
        icon: 'alert-circle-outline',
        iconColor: t.colors.danger,
        data: overdue,
      });
    if (today.length > 0)
      result.push({
        title: 'Today',
        icon: 'calendar-today',
        iconColor: t.colors.accent,
        data: today,
      });
    if (tomorrow.length > 0)
      result.push({
        title: 'Tomorrow',
        icon: 'calendar-arrow-right',
        iconColor: t.colors.warning,
        data: tomorrow,
      });
    if (upcoming.length > 0)
      result.push({
        title: 'Upcoming',
        icon: 'calendar-clock',
        iconColor: t.colors.success,
        data: upcoming,
      });
    if (someday.length > 0)
      result.push({
        title: 'Someday',
        icon: 'dots-horizontal-circle-outline',
        iconColor: t.colors.textMuted,
        data: someday,
      });

    // Completed tasks section
    const completed = tasks.filter((tk) => tk.isCompleted);
    if (completed.length > 0)
      result.push({
        title: 'Completed',
        icon: 'check-all',
        iconColor: t.colors.success,
        data: completed,
      });

    return result;
  }, [data, searchQuery, t]);

  // ── Active filter label ────────────────────────────────
  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (activeNav !== 'inbox') {
      const navLabel = NAV_ITEMS.find((n) => n.key === activeNav)?.label;
      if (navLabel) parts.push(navLabel);
    }
    if (filters.projectId) {
      parts.push(projectMap[filters.projectId]?.name ?? 'Project');
    }
    if (filters.labelId) {
      parts.push(
        labels.find((l) => l.id === filters.labelId)?.name ?? 'Label',
      );
    }
    return parts.join(' \u00b7 ');
  }, [activeNav, filters.projectId, filters.labelId, projectMap, labels]);

  const hasActiveFilters =
    !!filters.projectId || !!filters.labelId || activeNav !== 'inbox';

  // ── Render ─────────────────────────────────────────────
  return (
    <View
      style={[screenStyles.root, { backgroundColor: t.colors.background }]}
    >
      {/* Search / Top bar */}
      <SearchHeader
        query={searchQuery}
        onChangeQuery={setSearchQuery}
        onMenuPress={() => setDrawerOpen(true)}
        onAddTask={navigateToAddTask}
      />

      {/* Active filter indicator */}
      {hasActiveFilters && (
        <View
          style={[
            screenStyles.filterBar,
            {
              paddingHorizontal: t.spacing.md,
              paddingVertical: t.spacing.xs,
              backgroundColor: t.colors.surface,
              borderBottomColor: t.colors.border,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="filter-variant"
            size={14}
            color={t.colors.accent}
          />
          <AppText size="small" color={t.colors.accent}>
            {activeFilterLabel}
          </AppText>
          <TouchableOpacity
            onPress={() => {
              setActiveNav('inbox');
              setFilters({ limit: 100, notCompleted: true });
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={16}
              color={t.colors.textSubtle}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Task list */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={{
          paddingHorizontal: t.spacing.md,
          paddingTop: t.spacing.sm,
          paddingBottom: 100,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
            colors={[t.colors.accent]}
          />
        }
        renderSectionHeader={({ section }) => (
          <TaskSectionHeader
            title={section.title}
            icon={section.icon}
            iconColor={section.iconColor}
            count={section.data.length}
          />
        )}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onPress={() =>
              navigation.navigate('TaskDetail', { taskId: item.id })
            }
            onToggle={() =>
              toggleTask.mutate({
                id: item.id,
                isCompleted: !item.isCompleted,
              })
            }
            onEdit={() =>
              navigation.navigate('TaskForm', { taskId: item.id })
            }
            onDelete={() => handleDelete(item.id)}
            onDuplicate={() => handleDuplicate(item.id)}
            projectColor={
              item.projectId
                ? (projectMap[item.projectId]?.color ?? undefined)
                : undefined
            }
            projectName={
              item.projectId
                ? (projectMap[item.projectId]?.name ?? undefined)
                : undefined
            }
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={{ height: t.spacing.sm }} />
        )}
        ListEmptyComponent={
          <TasksEmptyState onCreateTask={navigateToAddTask} />
        }
      />

      {/* FAB */}
      <AppFAB onPress={navigateToAddTask} />

      {/* Sidebar drawer */}
      <SidebarDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeNav={activeNav}
        onNavSelect={handleNavSelect}
        projects={projects}
        labels={labels}
        onProjectSelect={handleProjectFilter}
        onLabelSelect={handleLabelFilter}
        selectedProjectId={filters.projectId}
        selectedLabelId={filters.labelId}
        onAddProject={() => navigation.navigate('ProjectForm', {})}
        onAddLabel={() => navigation.navigate('LabelForm', {})}
      />
    </View>
  );
};

const screenStyles = StyleSheet.create({
  root: { flex: 1 },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
