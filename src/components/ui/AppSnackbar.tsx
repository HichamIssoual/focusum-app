import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

type Tone = 'success' | 'error' | 'info';

interface Props {
  visible: boolean;
  message: string;
  tone?: Tone;
  onDismiss: () => void;
  duration?: number;
}

export const AppSnackbar = ({
  visible,
  message,
  tone = 'info',
  onDismiss,
  duration = 3000,
}: Props) => {
  const insets = useSafeAreaInsets();
  const th = useAppTheme();
  const anim = useRef(new Animated.Value(0)).current;

  const BG: Record<Tone, string> = {
    success: th.colors.successDim,
    error: th.colors.dangerDim,
    info: th.colors.surfaceAlt,
  };
  const FG: Record<Tone, string> = {
    success: th.colors.success,
    error: th.colors.danger,
    info: th.colors.text,
  };
  const BORDER: Record<Tone, string> = {
    success: th.colors.success + '44',
    error: th.colors.danger + '44',
    info: th.colors.border,
  };

  useEffect(() => {
    if (visible) {
      Animated.timing(anim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
      const t = setTimeout(() => {
        Animated.timing(anim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }).start(onDismiss);
      }, duration);
      return () => clearTimeout(t);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: insets.bottom + th.spacing.md,
          left: th.spacing.md,
          right: th.spacing.md,
          padding: th.spacing.md,
          borderRadius: th.radius.md,
          gap: th.spacing.sm,
          opacity: anim,
          backgroundColor: BG[tone],
          borderColor: BORDER[tone],
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        },
      ]}
    >
      <AppText size="small" weight="medium" color={FG[tone]} style={styles.msg}>
        {message}
      </AppText>
      <TouchableOpacity
        onPress={onDismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <AppText size="small" color={FG[tone]}>
          ✕
        </AppText>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    zIndex: 999,
  },
  msg: { flex: 1 },
});
