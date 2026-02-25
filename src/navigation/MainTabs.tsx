import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme } from '@/theme';
import { HabitType } from '@/types';
import { NotificationBell } from '@/components/app/NotificationBell';
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { StatsHubScreen } from '@/screens/stats/StatsHubScreen';
import { StatsProductivityScreen } from '@/screens/stats/StatsProductivityScreen';
import { StatsFocusDistributionScreen } from '@/screens/stats/StatsFocusDistributionScreen';
import { StatsCompletionRateScreen } from '@/screens/stats/StatsCompletionRateScreen';
import { StatsHeatmapScreen } from '@/screens/stats/StatsHeatmapScreen';
import { StatsCompareScreen } from '@/screens/stats/StatsCompareScreen';
import { StatsInsightsScreen } from '@/screens/stats/StatsInsightsScreen';
import { HabitsListScreen } from '@/screens/habits/HabitsListScreen';
import { HabitDetailScreen } from '@/screens/habits/HabitDetailScreen';
import { HabitFormScreen } from '@/screens/habits/HabitFormScreen';
import { HabitLogsScreen } from '@/screens/habits/HabitLogsScreen';
import { SubHabitsScreen } from '@/screens/habits/SubHabitsScreen';
import { SubHabitFormScreen } from '@/screens/habits/SubHabitFormScreen';
import { LevelsScreen } from '@/screens/habits/LevelsScreen';
import { LevelFormScreen } from '@/screens/habits/LevelFormScreen';
import { ElasticReviewScreen } from '@/screens/habits/ElasticReviewScreen';
import { TasksListScreen } from '@/screens/tasks/TasksListScreen';
import { TaskHubScreen } from '@/screens/tasks/TaskHubScreen';
import { TaskDetailScreen } from '@/screens/tasks/TaskDetailScreen';
import { TaskFormScreen } from '@/screens/tasks/TaskFormScreen';
import { TaskCalendarScreen } from '@/screens/tasks/TaskCalendarScreen';
import { ProjectsScreen } from '@/screens/tasks/ProjectsScreen';
import { ProjectFormScreen } from '@/screens/tasks/ProjectFormScreen';
import { LabelsScreen } from '@/screens/tasks/LabelsScreen';
import { LabelFormScreen } from '@/screens/tasks/LabelFormScreen';
import { PomodoroScreen } from '@/screens/pomodoro/PomodoroScreen';
import { PomodoroSessionsScreen } from '@/screens/pomodoro/PomodoroSessionsScreen';
import { PomodoroStatsScreen } from '@/screens/pomodoro/PomodoroStatsScreen';
import { SettingsScreen } from '@/screens/settings/SettingsScreen';
import { EditProfileScreen } from '@/screens/settings/EditProfileScreen';
import { ChangePasswordScreen } from '@/screens/settings/ChangePasswordScreen';
import { SessionsScreen } from '@/screens/settings/SessionsScreen';

export type DashboardStackParamList = {
  Dashboard: undefined;
  StatsHub: undefined;
  StatsProductivity: undefined;
  StatsFocusDistribution: undefined;
  StatsCompletionRate: undefined;
  StatsHeatmap: undefined;
  StatsCompare: undefined;
  StatsInsights: undefined;
};

export type MainTabParamList = {
  DashboardTab: undefined;
  HabitsTab: undefined;
  TasksTab: undefined;
  PomodoroTab: undefined;
  SettingsTab: undefined;
};

export type HabitsStackParamList = {
  HabitsList: undefined;
  HabitDetail: { habitId: string };
  /** habitId = edit mode; initial* = auto-fill from QuickAdd */
  HabitForm: {
    habitId?: string;
    initialTitle?: string;
    initialType?: HabitType;
    initialIconName?: string;
    initialIconColor?: string;
    initialTargetValue?: string;
    initialUnit?: string;
  };
  HabitLogs: { habitId: string };
  SubHabits: { habitId: string };
  SubHabitForm: { habitId: string; subHabitId?: string };
  Levels: { habitId: string; subHabitId: string };
  LevelForm: { habitId: string; subHabitId: string; levelId?: string };
  ElasticReview: { habitId: string };
};

export type TasksStackParamList = {
  TasksList: undefined;
  TaskDetail: { taskId: string };
  /** taskId = edit mode; parentTaskId = create subtask */
  TaskForm: { taskId?: string; parentTaskId?: string };
  TaskCalendar: undefined;
  Projects: undefined;
  ProjectForm: { projectId?: string };
  Labels: undefined;
  LabelForm: { labelId?: string };
};

export type PomodoroStackParamList = {
  Pomodoro: undefined;
  PomodoroSessions: undefined;
  PomodoroStats: undefined;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  Sessions: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();
const HabitsStack = createNativeStackNavigator<HabitsStackParamList>();
const TasksStack = createNativeStackNavigator<TasksStackParamList>();
const PomodoroStack = createNativeStackNavigator<PomodoroStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const useStackOptions = () => {
  const { colors } = useAppTheme();
  return {
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
  };
};

const DashboardStackScreen = () => {
  const stackScreenOptions = useStackOptions();
  return (
  <DashboardStack.Navigator screenOptions={stackScreenOptions}>
    <DashboardStack.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{ title: 'Home', headerRight: () => <NotificationBell /> }}
    />
    <DashboardStack.Screen
      name="StatsHub"
      component={StatsHubScreen}
      options={{ title: '📊 Stats' }}
    />
    <DashboardStack.Screen
      name="StatsProductivity"
      component={StatsProductivityScreen}
      options={{ title: 'Productivity Curve' }}
    />
    <DashboardStack.Screen
      name="StatsFocusDistribution"
      component={StatsFocusDistributionScreen}
      options={{ title: 'Focus Distribution' }}
    />
    <DashboardStack.Screen
      name="StatsCompletionRate"
      component={StatsCompletionRateScreen}
      options={{ title: 'Completion Rates' }}
    />
    <DashboardStack.Screen
      name="StatsHeatmap"
      component={StatsHeatmapScreen}
      options={{ title: 'Heatmap' }}
    />
    <DashboardStack.Screen
      name="StatsCompare"
      component={StatsCompareScreen}
      options={{ title: 'Compare Periods' }}
    />
    <DashboardStack.Screen
      name="StatsInsights"
      component={StatsInsightsScreen}
      options={{ title: 'Insights' }}
    />
  </DashboardStack.Navigator>
  );
};

const HabitsStackScreen = () => {
  const stackScreenOptions = useStackOptions();
  return (
  <HabitsStack.Navigator screenOptions={stackScreenOptions}>
    <HabitsStack.Screen
      name="HabitsList"
      component={HabitsListScreen}
      options={{ title: 'Habits', headerRight: () => <NotificationBell /> }}
    />
    <HabitsStack.Screen
      name="HabitDetail"
      component={HabitDetailScreen}
      options={{ title: 'Habit Detail' }}
    />
    <HabitsStack.Screen
      name="HabitForm"
      component={HabitFormScreen}
      options={({ route }) => ({
        title: route.params?.habitId ? 'Edit Habit' : 'New Habit',
      })}
    />
    <HabitsStack.Screen
      name="HabitLogs"
      component={HabitLogsScreen}
      options={{ title: 'Logs' }}
    />
    <HabitsStack.Screen
      name="SubHabits"
      component={SubHabitsScreen}
      options={{ title: 'Sub-habits' }}
    />
    <HabitsStack.Screen
      name="SubHabitForm"
      component={SubHabitFormScreen}
      options={({ route }) => ({
        title: route.params?.subHabitId ? 'Edit Sub-habit' : 'New Sub-habit',
      })}
    />
    <HabitsStack.Screen
      name="Levels"
      component={LevelsScreen}
      options={{ title: 'Levels' }}
    />
    <HabitsStack.Screen
      name="LevelForm"
      component={LevelFormScreen}
      options={({ route }) => ({
        title: route.params?.levelId ? 'Edit Level' : 'New Level',
      })}
    />
    <HabitsStack.Screen
      name="ElasticReview"
      component={ElasticReviewScreen}
      options={{ title: 'Elastic Review' }}
    />
  </HabitsStack.Navigator>
  );
};

const TasksStackScreen = () => {
  const stackScreenOptions = useStackOptions();
  return (
  <TasksStack.Navigator screenOptions={stackScreenOptions}>
    <TasksStack.Screen
      name="TasksList"
      component={TaskHubScreen}
      options={{ title: 'Tasks', headerShown: false }}
    />
    <TasksStack.Screen
      name="TaskDetail"
      component={TaskDetailScreen}
      options={{ title: 'Task Detail' }}
    />
    <TasksStack.Screen
      name="TaskForm"
      component={TaskFormScreen}
      options={({ route }) => ({
        title: route.params?.taskId ? 'Edit Task' : 'New Task',
      })}
    />
    <TasksStack.Screen
      name="TaskCalendar"
      component={TaskCalendarScreen}
      options={{ title: 'Calendar' }}
    />
    <TasksStack.Screen
      name="Projects"
      component={ProjectsScreen}
      options={{ title: 'Projects' }}
    />
    <TasksStack.Screen
      name="ProjectForm"
      component={ProjectFormScreen}
      options={({ route }) => ({
        title: route.params?.projectId ? 'Edit Project' : 'New Project',
      })}
    />
    <TasksStack.Screen
      name="Labels"
      component={LabelsScreen}
      options={{ title: 'Labels' }}
    />
    <TasksStack.Screen
      name="LabelForm"
      component={LabelFormScreen}
      options={({ route }) => ({
        title: route.params?.labelId ? 'Edit Label' : 'New Label',
      })}
    />
  </TasksStack.Navigator>
  );
};

const PomodoroStackScreen = () => {
  const stackScreenOptions = useStackOptions();
  return (
  <PomodoroStack.Navigator screenOptions={stackScreenOptions}>
    <PomodoroStack.Screen
      name="Pomodoro"
      component={PomodoroScreen}
      options={{ title: 'Pomodoro', headerRight: () => <NotificationBell /> }}
    />
    <PomodoroStack.Screen
      name="PomodoroSessions"
      component={PomodoroSessionsScreen}
      options={{ title: 'Sessions' }}
    />
    <PomodoroStack.Screen
      name="PomodoroStats"
      component={PomodoroStatsScreen}
      options={{ title: 'Focus Stats' }}
    />
  </PomodoroStack.Navigator>
  );
};

const SettingsStackScreen = () => {
  const stackScreenOptions = useStackOptions();
  return (
  <SettingsStack.Navigator screenOptions={stackScreenOptions}>
    <SettingsStack.Screen
      name="SettingsHome"
      component={SettingsScreen}
      options={{ title: 'Settings', headerRight: () => <NotificationBell /> }}
    />
    <SettingsStack.Screen
      name="EditProfile"
      component={EditProfileScreen}
      options={{ title: 'Edit Profile' }}
    />
    <SettingsStack.Screen
      name="ChangePassword"
      component={ChangePasswordScreen}
      options={{ title: 'Change Password' }}
    />
    <SettingsStack.Screen
      name="Sessions"
      component={SessionsScreen}
      options={{ title: 'Active Sessions' }}
    />
  </SettingsStack.Navigator>
  );
};

export const MainTabs = () => {
  const { colors } = useAppTheme();
  return (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: colors.surface },
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarIcon: ({ color, size }) => {
        const iconMap: Record<string, string> = {
          DashboardTab: 'home-outline',
          HabitsTab: 'repeat',
          TasksTab: 'checkbox-marked-outline',
          PomodoroTab: 'timer-outline',
          SettingsTab: 'cog-outline',
        };
        const iconName = iconMap[route.name] ?? 'dots-horizontal';
        return (
          <MaterialCommunityIcons
            name={iconName as any}
            size={size}
            color={color}
          />
        );
      },
    })}
  >
    <Tab.Screen name="DashboardTab" component={DashboardStackScreen} options={{ title: 'Home' }} />
    <Tab.Screen name="HabitsTab" component={HabitsStackScreen} options={{ title: 'Habits' }} />
    <Tab.Screen name="TasksTab" component={TasksStackScreen} options={{ title: 'Tasks' }} />
    <Tab.Screen
      name="PomodoroTab"
      component={PomodoroStackScreen}
      options={{ title: 'Pomodoro' }}
    />
    <Tab.Screen name="SettingsTab" component={SettingsStackScreen} options={{ title: 'Settings' }} />
  </Tab.Navigator>
  );
};
