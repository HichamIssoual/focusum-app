import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppBottomSheet, AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppText } from '@/components/ui/AppText';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppProgressBar } from '@/components/ui/AppProgressBar';
import { useLogHabit } from '@/hooks/useHabits';
import { renderHabitIcon } from '@/utils/habitIcon';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

// ── Public ref ───────────────────────────────────────────────────────────────
export interface ProgressLogSheetRef {
  expand: (
    habitId: string,
    habitTitle: string,
    habitIconName: string,
    habitIconColor: string,
    currentValue: number,
    targetValue: number | null,
    unit?: string | null,
  ) => void;
  close: () => void;
}

// ── Component ────────────────────────────────────────────────────────────────
export const ProgressLogSheet = forwardRef<ProgressLogSheetRef>((_, ref) => {
  const t = useAppTheme();
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const logHabit = useLogHabit();

  const [habitId, setHabitId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [iconName, setIconName] = useState('');
  const [iconColor, setIconColor] = useState('');
  const [currentValue, setCurrentValue] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [unit, setUnit] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [mode, setMode] = useState<'ADD' | 'REPLACE'>('ADD');
  const [success, setSuccess] = useState(false);

  useImperativeHandle(ref, () => ({
    expand: (id, hTitle, hIconName, hIconColor, curVal, tgt, hUnit) => {
      setHabitId(id);
      setTitle(hTitle);
      setIconName(hIconName);
      setIconColor(hIconColor);
      setCurrentValue(curVal);
      setTarget(tgt);
      setUnit(hUnit ?? null);
      setInputValue('');
      // If daily target already reached, default to REPLACE
      const reached = tgt != null && tgt > 0 && curVal >= tgt;
      setMode(reached ? 'REPLACE' : 'ADD');
      setSuccess(false);
      sheetRef.current?.expand();
    },
    close: () => {
      sheetRef.current?.close();
    },
  }));

  const handleInputChange = useCallback((text: string) => {
    setInputValue(text);
  }, []);

  const handleSubmit = async () => {
    if (!habitId) return;
    const n = parseInt(inputValue, 10);
    if (isNaN(n) || n <= 0) {
      Alert.alert('Validation', 'Enter a positive number.');
      return;
    }

    try {
      await logHabit.mutateAsync({ habitId, payload: { value: n, mode } });
      setSuccess(true);
      setTimeout(() => {
        sheetRef.current?.close();
        setSuccess(false);
      }, 1000);
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const ratio =
    target && target > 0 ? Math.min(1, currentValue / target) : 0;

  const targetReached = target != null && target > 0 && currentValue >= target;

  return (
    <AppBottomSheet
      ref={sheetRef}
      snapPoints={['45%']}
      title={success ? 'Logged!' : 'Log Progress'}
    >
      <View style={[styles.content, { paddingHorizontal: t.spacing.md }]}>
        {success ? (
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
              Progress logged!
            </AppText>
          </View>
        ) : (
          <>
            {/* Habit info */}
            <View style={styles.headerRow}>
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: t.colors.surfaceAlt,
                    borderRadius: t.radius.md,
                  },
                ]}
              >
                {renderHabitIcon(iconName, 24, iconColor || t.colors.accent)}
              </View>
              <View style={{ flex: 1, marginLeft: t.spacing.sm }}>
                <AppText weight="semibold" numberOfLines={1}>
                  {title}
                </AppText>
                <AppText size="small" muted>
                  Current: {currentValue.toLocaleString()}
                  {unit ? ` ${unit}` : ''}
                  {target ? ` / ${target.toLocaleString()}${unit ? ` ${unit}` : ''}` : ''}
                </AppText>
              </View>
            </View>

            {/* Progress bar */}
            {target != null && target > 0 && (
              <View style={{ marginTop: t.spacing.sm }}>
                <AppProgressBar
                  progress={ratio}
                  height={6}
                  color={ratio >= 1 ? t.colors.success : t.colors.accent}
                />
              </View>
            )}

            {/* ADD / REPLACE mode toggle */}
            <View style={[styles.modeRow, { marginTop: t.spacing.md }]}>
              {(['ADD', 'REPLACE'] as const).map((m) => {
                const active = mode === m;
                const disabled = m === 'ADD' && targetReached;
                return (
                  <Pressable
                    key={m}
                    onPress={() => { if (!disabled) setMode(m); }}
                    disabled={disabled}
                    style={[
                      styles.modeBtn,
                      {
                        borderColor: disabled
                          ? t.colors.border
                          : active ? t.colors.accent : t.colors.border,
                        backgroundColor: disabled
                          ? t.colors.surfaceAlt
                          : active ? t.colors.accent + '18' : 'transparent',
                        borderRadius: t.radius.md,
                        opacity: disabled ? 0.5 : 1,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={m === 'ADD' ? 'plus-circle-outline' : 'swap-horizontal'}
                      size={16}
                      color={disabled ? t.colors.textSubtle : active ? t.colors.accent : t.colors.textMuted}
                    />
                    <AppText
                      size="small"
                      weight={active ? 'semibold' : 'regular'}
                      color={disabled ? t.colors.textSubtle : active ? t.colors.accent : t.colors.textMuted}
                    >
                      {m === 'ADD' ? 'Add' : 'Replace'}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
            {targetReached && (
              <AppText size="micro" color={t.colors.success} style={{ marginTop: 4 }}>
                Daily target reached — use Replace to adjust.
              </AppText>
            )}

            {/* Numeric input */}
            <View style={{ marginTop: t.spacing.md }}>
              <AppTextInput
                label={mode === 'ADD' ? `Add value${unit ? ` (${unit})` : ''}` : `Set value${unit ? ` (${unit})` : ''}`}
                value={inputValue}
                onChangeText={handleInputChange}
                keyboardType="number-pad"
                placeholder="e.g. 500"
                helper={
                  mode === 'ADD'
                    ? 'Amount to add to your current progress.'
                    : 'This will replace your current progress.'
                }
              />
            </View>

            {/* Submit */}
            <View style={{ marginTop: t.spacing.md }}>
              <AppButton
                label="Log Progress"
                onPress={handleSubmit}
                loading={logHabit.isPending}
                icon={
                  <MaterialCommunityIcons
                    name="check-circle-outline"
                    size={18}
                    color="#fff"
                  />
                }
              />
            </View>
          </>
        )}
      </View>
    </AppBottomSheet>
  );
});

ProgressLogSheet.displayName = 'ProgressLogSheet';

const styles = StyleSheet.create({
  content: { flex: 1 },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
  },
});
