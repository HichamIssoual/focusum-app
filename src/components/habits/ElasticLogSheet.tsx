import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppBottomSheet, AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { useLogHabit, useSubHabits, useLevels } from '@/hooks/useHabits';
import { HabitSubHabit, HabitLevel } from '@/types';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';
import { Alert } from 'react-native';

// ── Public ref interface ────────────────────────────────
export interface ElasticLogSheetRef {
  expand: (habitId: string) => void;
  close: () => void;
}

export const ElasticLogSheet = forwardRef<ElasticLogSheetRef>((_, ref) => {
  const t = useAppTheme();
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const logHabit = useLogHabit();

  // ── Internal state ──────────────────────────────────────
  const [habitId, setHabitId] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSubHabit, setSelectedSubHabit] = useState<HabitSubHabit | null>(null);
  const [loggedSuccess, setLoggedSuccess] = useState(false);

  // ── Data ────────────────────────────────────────────────
  const { data: subHabits = [], isLoading: subLoading } = useSubHabits(
    habitId ?? undefined,
  );
  const { data: levels = [], isLoading: levelsLoading } = useLevels(
    habitId ?? undefined,
    selectedSubHabit?.id ?? undefined,
  );

  // ── Imperative handle ─────────────────────────────────
  useImperativeHandle(ref, () => ({
    expand: (id: string) => {
      setHabitId(id);
      setStep(1);
      setSelectedSubHabit(null);
      setLoggedSuccess(false);
      sheetRef.current?.expand();
    },
    close: () => {
      sheetRef.current?.close();
      reset();
    },
  }));

  const reset = useCallback(() => {
    setHabitId(null);
    setStep(1);
    setSelectedSubHabit(null);
    setLoggedSuccess(false);
  }, []);

  // ── Select sub-habit ──────────────────────────────────
  const handleSelectSubHabit = (sh: HabitSubHabit) => {
    setSelectedSubHabit(sh);
    setStep(2);
  };

  // ── Select level → log ───────────────────────────────
  const handleSelectLevel = async (level: HabitLevel) => {
    if (!habitId || !selectedSubHabit) return;

    try {
      await logHabit.mutateAsync({
        habitId,
        payload: {
          subHabitId: selectedSubHabit.id,
          levelId: level.id,
        },
      });
      setLoggedSuccess(true);
      // Auto-close after showing success
      setTimeout(() => {
        sheetRef.current?.close();
        reset();
      }, 1200);
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  // ── Back to step 1 ───────────────────────────────────
  const handleBack = () => {
    setStep(1);
    setSelectedSubHabit(null);
  };

  // ── Points color based on value ───────────────────────
  const pointsColor = (points: number): string => {
    if (points <= 1) return t.colors.success;
    if (points <= 2) return t.colors.accent;
    return t.colors.purple;
  };

  // ── Render ────────────────────────────────────────────
  const title =
    loggedSuccess
      ? 'Logged!'
      : step === 1
        ? 'Choose Sub-habit'
        : `Choose Level`;

  return (
    <AppBottomSheet
      ref={sheetRef}
      snapPoints={['65%']}
      title={title}
      onClose={reset}
    >
      <View style={[styles.container, { paddingHorizontal: t.spacing.md }]}>
        {/* Success state */}
        {loggedSuccess && (
          <View style={styles.successContainer}>
            <MaterialCommunityIcons
              name="check-decagram"
              size={64}
              color={t.colors.success}
            />
            <AppText
              size="subheading"
              weight="bold"
              color={t.colors.success}
              style={{ marginTop: t.spacing.md }}
            >
              Performance logged!
            </AppText>
            {selectedSubHabit && (
              <AppText muted style={{ marginTop: t.spacing.xs }}>
                {selectedSubHabit.title}
              </AppText>
            )}
          </View>
        )}

        {/* Step 1: Sub-habit list */}
        {!loggedSuccess && step === 1 && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: t.spacing.sm, paddingBottom: t.spacing.lg }}
          >
            {subLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={t.colors.accent} />
                <AppText muted style={{ marginTop: t.spacing.sm }}>
                  Loading sub-habits…
                </AppText>
              </View>
            )}

            {!subLoading && subHabits.length === 0 && (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons
                  name="format-list-bulleted"
                  size={40}
                  color={t.colors.textSubtle}
                />
                <AppText muted align="center" style={{ marginTop: t.spacing.sm }}>
                  No sub-habits configured.{'\n'}Add them from the habit detail screen.
                </AppText>
              </View>
            )}

            {subHabits.map((sh) => (
              <TouchableOpacity
                key={sh.id}
                activeOpacity={0.7}
                onPress={() => handleSelectSubHabit(sh)}
              >
                <AppCard>
                  <View style={styles.subHabitRow}>
                    <View
                      style={[
                        styles.subHabitIcon,
                        {
                          backgroundColor: t.colors.purpleDim,
                          borderRadius: t.radius.sm,
                        },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="layers-outline"
                        size={20}
                        color={t.colors.purple}
                      />
                    </View>
                    <View style={styles.subHabitBody}>
                      <AppText weight="medium">{sh.title}</AppText>
                      <View style={styles.subHabitMeta}>
                        {sh.hasMinimum && (
                          <AppBadge label="Minimum" tone="warning" size="sm" />
                        )}
                        <AppText muted size="micro">
                          Order: {sh.order}
                        </AppText>
                      </View>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color={t.colors.textMuted}
                    />
                  </View>
                </AppCard>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Step 2: Level list */}
        {!loggedSuccess && step === 2 && (
          <View style={{ flex: 1 }}>
            {/* Back + sub-habit name */}
            <TouchableOpacity
              onPress={handleBack}
              style={[styles.backRow, { marginBottom: t.spacing.sm }]}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={20}
                color={t.colors.accent}
              />
              <AppText weight="medium" color={t.colors.accent} style={{ marginLeft: 4 }}>
                {selectedSubHabit?.title}
              </AppText>
            </TouchableOpacity>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: t.spacing.sm, paddingBottom: t.spacing.lg }}
            >
              {levelsLoading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={t.colors.accent} />
                  <AppText muted style={{ marginTop: t.spacing.sm }}>
                    Loading levels…
                  </AppText>
                </View>
              )}

              {!levelsLoading && levels.length === 0 && (
                <View style={styles.emptyContainer}>
                  <MaterialCommunityIcons
                    name="trophy-outline"
                    size={40}
                    color={t.colors.textSubtle}
                  />
                  <AppText muted align="center" style={{ marginTop: t.spacing.sm }}>
                    No levels configured.{'\n'}Add them from the sub-habit detail screen.
                  </AppText>
                </View>
              )}

              {levels.map((lv) => (
                <TouchableOpacity
                  key={lv.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelectLevel(lv)}
                  disabled={logHabit.isPending}
                >
                  <AppCard>
                    <View style={styles.levelRow}>
                      <View
                        style={[
                          styles.levelBadge,
                          {
                            backgroundColor: pointsColor(lv.points) + '22',
                            borderRadius: t.radius.sm,
                          },
                        ]}
                      >
                        <AppText
                          size="small"
                          weight="bold"
                          color={pointsColor(lv.points)}
                        >
                          L{lv.levelNumber}
                        </AppText>
                      </View>
                      <View style={styles.levelBody}>
                        <AppText weight="medium">{lv.label}</AppText>
                        <View style={styles.levelMeta}>
                          <AppBadge
                            label={`${lv.points} pts`}
                            tone={lv.points <= 1 ? 'success' : lv.points <= 2 ? 'accent' : 'purple'}
                            size="sm"
                          />
                          {lv.targetValue != null && (
                            <AppText muted size="micro">
                              Target: {lv.targetValue}
                            </AppText>
                          )}
                        </View>
                      </View>
                      {logHabit.isPending ? (
                        <ActivityIndicator size="small" color={t.colors.accent} />
                      ) : (
                        <MaterialCommunityIcons
                          name="play-circle-outline"
                          size={24}
                          color={t.colors.accent}
                        />
                      )}
                    </View>
                  </AppCard>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    </AppBottomSheet>
  );
});

ElasticLogSheet.displayName = 'ElasticLogSheet';

const styles = StyleSheet.create({
  container: { flex: 1 },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  loadingContainer: { alignItems: 'center', paddingVertical: 32 },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  subHabitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  subHabitIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subHabitBody: { flex: 1, gap: 4 },
  subHabitMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backRow: { flexDirection: 'row', alignItems: 'center' },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  levelBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBody: { flex: 1, gap: 4 },
  levelMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
