/**
 * PomodoroScreen (v2)
 *
 * Smart entry point for the Pomodoro tab.
 * - If an active session exists on the server → shows the circular countdown timer.
 * - Otherwise → shows the session-start form.
 *
 * Timer features:
 *  • Circular SVG progress ring animated via Animated.Value
 *  • Pause / resume with wall-clock time accounting
 *  • Auto-stop: calls POST /pomodoro/stop when countdown reaches zero (up to 3 retries)
 *  • AppState listener: recalculates remaining time on app-foreground to handle backgrounding
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  AppState,
  AppStateStatus,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppDivider } from '@/components/ui/AppDivider';
import { useActiveSession, useStartSession, useStopSession } from '@/hooks/usePomodoro';
import { useTask, useTasks } from '@/hooks/useTasks';
import { PomodoroStackParamList } from '@/navigation/MainTabs';
import { PomodoroSession } from '@/types';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<PomodoroStackParamList, 'Pomodoro'>;

// ─── Ring constants ──────────────────────────────────────────────────────────
const RING_SIZE = 220;
const STROKE_WIDTH = 14;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ─── Duration presets ────────────────────────────────────────────────────────
const DURATION_PRESETS = [5, 10, 15, 25, 30, 45, 50, 60] as const;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
const formatCountdown = (totalSecs: number) => {
  const s = Math.max(0, totalSecs);
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

// ─── Circular ring ────────────────────────────────────────────────────────────
const CircularRing = ({
  progressAnim,
  children,
  trackColor,
  ringColor,
}: {
  progressAnim: Animated.Value;
  children?: React.ReactNode;
  trackColor: string;
  ringColor: string;
}) => (
  <View
    style={{
      width: RING_SIZE,
      height: RING_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
      <G rotation="-90" origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}>
        {/* Track (background circle) */}
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          stroke={trackColor}
          strokeWidth={STROKE_WIDTH}
          fill="none"
        />
        {/* Animated progress arc */}
        <AnimatedCircle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          stroke={ringColor}
          strokeWidth={STROKE_WIDTH}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={progressAnim}
        />
      </G>
    </Svg>
    {children}
  </View>
);

// ─── Active session timer view ────────────────────────────────────────────────
const ActiveSessionView = ({ session }: { session: PomodoroSession }) => {
  const stopSession = useStopSession();
  const { data: linkedTask } = useTask(session.taskId ?? undefined);
  const t = useAppTheme();

  const totalSeconds = session.plannedDuration * 60;
  const startedAtMs = new Date(session.startedAt).getTime();

  // Wall-clock based pause tracking (refs avoid stale closures)
  const totalPausedMsRef = useRef(0);
  const pauseStartRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoStoppedRef = useRef(false);

  const calcSecondsLeft = useCallback(() => {
    let pausedMs = totalPausedMsRef.current;
    if (pauseStartRef.current !== null) {
      pausedMs += Date.now() - pauseStartRef.current;
    }
    const elapsedMs = Date.now() - startedAtMs - pausedMs;
    return Math.max(0, totalSeconds - Math.floor(elapsedMs / 1000));
  }, [startedAtMs, totalSeconds]);

  const [secondsLeft, setSecondsLeft] = useState(() => calcSecondsLeft());
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Animated value for ring: CIRCUMFERENCE = empty, 0 = full
  const initialOffset = totalSeconds > 0
    ? CIRCUMFERENCE * (secondsLeft / totalSeconds)
    : 0;
  const progressAnim = useRef(new Animated.Value(initialOffset)).current;

  // Smoothly animate ring on each secondsLeft change
  useEffect(() => {
    const target = totalSeconds > 0 ? CIRCUMFERENCE * (secondsLeft / totalSeconds) : 0;
    Animated.timing(progressAnim, {
      toValue: target,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [secondsLeft]);

  // Auto-stop with exponential retry (max 3 attempts)
  const handleAutoStop = useCallback(async () => {
    if (autoStoppedRef.current) return;
    autoStoppedRef.current = true;
    let attempt = 0;
    while (attempt < 3) {
      try {
        await stopSession.mutateAsync(undefined);
        return;
      } catch {
        attempt++;
        if (attempt < 3) {
          await new Promise<void>((r) => setTimeout(r, 1000 * attempt));
        }
      }
    }
    Alert.alert(
      'Could not sync',
      'The session finished but could not be saved to the server.',
    );
  }, [stopSession]);

  // 500ms tick loop for smooth display
  const startTick = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      const left = calcSecondsLeft();
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        setIsFinished(true);
        handleAutoStop();
      }
    }, 500);
  }, [calcSecondsLeft, handleAutoStop]);

  // Mount: start ticking
  useEffect(() => {
    if (secondsLeft > 0) startTick();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AppState: recalculate on foreground return
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active' && !isPaused && !isFinished) {
        const left = calcSecondsLeft();
        setSecondsLeft(left);
        if (left === 0) {
          setIsFinished(true);
          handleAutoStop();
        }
      }
    });
    return () => sub.remove();
  }, [isPaused, isFinished, calcSecondsLeft, handleAutoStop]);

  const handlePause = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    pauseStartRef.current = Date.now();
    setIsPaused(true);
  };

  const handleResume = () => {
    if (pauseStartRef.current !== null) {
      totalPausedMsRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = null;
    }
    setIsPaused(false);
    startTick();
  };

  const handleStop = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    try {
      await stopSession.mutateAsync(undefined);
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const ringColor = isFinished ? t.colors.success : t.colors.accent;

  return (
    <ScrollView
      contentContainerStyle={[
        styles.activeContent,
        { paddingHorizontal: t.spacing.lg, paddingBottom: t.spacing.xl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Ring */}
      <CircularRing
        progressAnim={progressAnim}
        trackColor={t.colors.surfaceAlt}
        ringColor={ringColor}
      >
        <View style={styles.ringCenter}>
          {isFinished ? (
            <>
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={42}
                color={t.colors.success}
              />
              <AppText
                weight="bold"
                style={{ fontSize: 16, marginTop: 4 }}
                color={t.colors.success}
              >
                Done!
              </AppText>
            </>
          ) : (
            <>
              <AppText
                weight="bold"
                style={[
                  styles.countdown,
                  { color: isPaused ? t.colors.textMuted : t.colors.text },
                ]}
              >
                {formatCountdown(secondsLeft)}
              </AppText>
              {isPaused && (
                <AppText size="small" muted style={{ marginTop: 2 }}>
                  paused
                </AppText>
              )}
            </>
          )}
        </View>
      </CircularRing>

      {/* Session info card */}
      <AppCard style={styles.infoCard}>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons
            name="timer-outline"
            size={16}
            color={t.colors.textSubtle}
          />
          <AppText size="small" muted>
            Planned
          </AppText>
          <AppText size="small" weight="semibold">
            {session.plannedDuration} min
          </AppText>
        </View>
        {linkedTask && (
          <>
            <AppDivider />
            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="checkbox-marked-circle-outline"
                size={16}
                color={t.colors.accent}
              />
              <AppText size="small" muted>
                Task
              </AppText>
              <AppText
                size="small"
                weight="medium"
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {linkedTask.title}
              </AppText>
            </View>
          </>
        )}
      </AppCard>

      {/* Controls */}
      {isFinished ? (
        <AppButton
          label="Complete session"
          onPress={handleStop}
          loading={stopSession.isPending}
          style={styles.fullWidthBtn}
        />
      ) : (
        <View style={styles.controlRow}>
          <AppButton
            label={isPaused ? 'Resume' : 'Pause'}
            variant={isPaused ? 'primary' : 'secondary'}
            onPress={isPaused ? handleResume : handlePause}
            style={{ flex: 1 }}
          />
          <AppButton
            label="Stop"
            variant="danger"
            onPress={handleStop}
            loading={stopSession.isPending}
            style={{ flex: 1 }}
          />
        </View>
      )}
    </ScrollView>
  );
};

// ─── Start session view ───────────────────────────────────────────────────────
const StartSessionView = ({ navigation }: { navigation: Props['navigation'] }) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(25);
  const [customDuration, setCustomDuration] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showTaskPicker, setShowTaskPicker] = useState(false);
  const t = useAppTheme();

  const startSession = useStartSession();
  const { data: tasksResult } = useTasks({ notCompleted: true, limit: 100 });
  const taskItems = tasksResult?.items ?? [];
  const selectedTask = taskItems.find((tk) => tk.id === selectedTaskId);

  const effectiveDuration = customDuration
    ? parseInt(customDuration, 10) || selectedDuration
    : selectedDuration;

  const handleStart = async () => {
    if (
      !Number.isInteger(effectiveDuration) ||
      effectiveDuration < 1 ||
      effectiveDuration > 240
    ) {
      Alert.alert('Validation', 'Duration must be between 1 and 240 minutes.');
      return;
    }
    try {
      await startSession.mutateAsync({
        plannedDuration: effectiveDuration,
        ...(selectedTaskId ? { taskId: selectedTaskId } : {}),
      });
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[
        styles.startContent,
        { paddingHorizontal: t.spacing.lg },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Duration */}
      <AppText size="subheading" weight="bold">
        Duration
      </AppText>
      <View style={styles.chipRow}>
        {DURATION_PRESETS.map((d) => {
          const isActive = selectedDuration === d && !customDuration;
          return (
            <TouchableOpacity
              key={d}
              style={[
                styles.chip,
                {
                  borderColor: isActive ? t.colors.accent : t.colors.border,
                  borderRadius: t.radius.pill,
                  backgroundColor: isActive ? t.colors.accent : 'transparent',
                },
              ]}
              onPress={() => {
                setSelectedDuration(d);
                setCustomDuration('');
              }}
              activeOpacity={0.7}
            >
              <AppText
                size="small"
                weight={isActive ? 'semibold' : 'regular'}
                color={isActive ? '#fff' : t.colors.textMuted}
              >
                {d} min
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <AppTextInput
        label="Custom duration (min)"
        value={customDuration}
        onChangeText={setCustomDuration}
        keyboardType="number-pad"
        placeholder="e.g. 90"
        helper="1–240 minutes"
      />

      {/* Task link */}
      <AppText size="subheading" weight="bold" style={{ marginTop: t.spacing.xs }}>
        Link to task (optional)
      </AppText>

      {selectedTask ? (
        <AppCard style={styles.selectedTaskCard}>
          <MaterialCommunityIcons
            name="checkbox-marked-circle-outline"
            size={18}
            color={t.colors.accent}
          />
          <AppText weight="medium" numberOfLines={1} style={{ flex: 1 }}>
            {selectedTask.title}
          </AppText>
          <TouchableOpacity onPress={() => setSelectedTaskId(null)}>
            <MaterialCommunityIcons
              name="close-circle-outline"
              size={20}
              color={t.colors.danger}
            />
          </TouchableOpacity>
        </AppCard>
      ) : (
        <TouchableOpacity
          style={styles.taskPickerToggle}
          onPress={() => setShowTaskPicker((v) => !v)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name={showTaskPicker ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={t.colors.accent}
          />
          <AppText color={t.colors.accent}>
            {showTaskPicker ? 'Hide tasks' : 'Choose a task'}
          </AppText>
        </TouchableOpacity>
      )}

      {showTaskPicker && !selectedTask && (
        <AppCard style={styles.taskPickerCard}>
          {taskItems.length === 0 ? (
            <AppText muted size="small">
              No open tasks found.
            </AppText>
          ) : (
            taskItems.map((task, idx) => (
              <View key={task.id}>
                {idx > 0 && <AppDivider />}
                <TouchableOpacity
                  style={styles.taskPickerRow}
                  onPress={() => {
                    setSelectedTaskId(task.id);
                    setShowTaskPicker(false);
                  }}
                  activeOpacity={0.7}
                >
                  <AppText weight="medium" numberOfLines={1} style={{ flex: 1 }}>
                    {task.title}
                  </AppText>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={16}
                    color={t.colors.textMuted}
                  />
                </TouchableOpacity>
              </View>
            ))
          )}
        </AppCard>
      )}

      {/* Start */}
      <AppButton
        label={`Start ${effectiveDuration} min session`}
        onPress={handleStart}
        loading={startSession.isPending}
        style={styles.startBtn}
      />

      {/* Navigation shortcuts */}
      <View style={styles.navLinks}>
        <TouchableOpacity
          style={styles.navLink}
          onPress={() => navigation.navigate('PomodoroSessions')}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="format-list-bulleted"
            size={18}
            color={t.colors.accent}
          />
          <AppText color={t.colors.accent} style={{ flex: 1 }}>
            All sessions
          </AppText>
          <MaterialCommunityIcons
            name="chevron-right"
            size={16}
            color={t.colors.accent}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navLink}
          onPress={() => navigation.navigate('PomodoroStats')}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="chart-bar"
            size={18}
            color={t.colors.accent}
          />
          <AppText color={t.colors.accent} style={{ flex: 1 }}>
            Focus stats
          </AppText>
          <MaterialCommunityIcons
            name="chevron-right"
            size={16}
            color={t.colors.accent}
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// ─── Smart entry screen ───────────────────────────────────────────────────────
export const PomodoroScreen = ({ navigation }: Props) => {
  const t = useAppTheme();
  const { data: activeSession, isLoading } = useActiveSession();

  if (isLoading) {
    return (
      <AppScreen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={t.colors.accent} />
        </View>
      </AppScreen>
    );
  }

  if (activeSession) {
    return (
      <AppScreen>
        <ActiveSessionView session={activeSession} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <StartSessionView navigation={navigation} />
    </AppScreen>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Active
  activeContent: {
    alignItems: 'center',
    gap: 20,
    paddingTop: 24,
  },
  ringCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: {
    fontSize: 54,
    lineHeight: 64,
  },
  infoCard: {
    width: '100%',
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  fullWidthBtn: {
    width: '100%',
  },

  // Start
  startContent: {
    gap: 16,
    paddingTop: 20,
    paddingBottom: 40,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  selectedTaskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  taskPickerToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  taskPickerCard: {
    gap: 0,
    maxHeight: 280,
  },
  taskPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  startBtn: {
    marginTop: 4,
  },
  navLinks: {
    gap: 4,
  },
  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
});

