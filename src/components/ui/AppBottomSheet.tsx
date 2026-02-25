import {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  useCallback,
  ReactNode,
} from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Animated,
  Pressable,
  TouchableOpacity,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const BACKDROP_OPACITY = 0.6;

interface Props {
  snapPoints?: (string | number)[];
  title?: string;
  children: ReactNode;
  onClose?: () => void;
}

export interface AppBottomSheetRef {
  expand: () => void;
  close: () => void;
}

/**
 * Lightweight bottom-sheet built on RN Modal + Animated.
 * API-compatible with the previous @gorhom/bottom-sheet wrapper:
 *   ref.current.expand()  – opens the sheet
 *   ref.current.close()   – closes the sheet
 */
export const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ snapPoints = ['50%'], title, children, onClose }, ref) => {
    const t = useAppTheme();
    const [visible, setVisible] = useState(false);
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    // Derive height from the last (largest) snap-point
    const sheetHeight = (() => {
      const sp = snapPoints[snapPoints.length - 1] ?? '50%';
      if (typeof sp === 'number') return sp;
      const pct = parseFloat(sp) / 100;
      return SCREEN_HEIGHT * (isNaN(pct) ? 0.5 : pct);
    })();

    const animateIn = useCallback(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: BACKDROP_OPACITY,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }, [slideAnim, backdropAnim]);

    const animateOut = useCallback(
      (cb?: () => void) => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: SCREEN_HEIGHT,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(backdropAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setVisible(false);
          cb?.();
        });
      },
      [slideAnim, backdropAnim],
    );

    const expand = useCallback(() => {
      slideAnim.setValue(SCREEN_HEIGHT);
      backdropAnim.setValue(0);
      setVisible(true);
      // Animate on next tick so Modal is mounted
      requestAnimationFrame(() => animateIn());
    }, [slideAnim, backdropAnim, animateIn]);

    const close = useCallback(() => {
      animateOut(() => onClose?.());
    }, [animateOut, onClose]);

    useImperativeHandle(ref, () => ({ expand, close }), [expand, close]);

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={close}
      >
        <KeyboardAvoidingView
          style={styles.wrapper}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Backdrop */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: '#000', opacity: backdropAnim },
            ]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={close} />
          </Animated.View>

          {/* Sheet */}
          <Animated.View
            style={[
              styles.sheet,
              {
                height: sheetHeight,
                backgroundColor: t.colors.surfaceAlt,
                borderTopLeftRadius: t.radius.xl,
                borderTopRightRadius: t.radius.xl,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Handle indicator */}
            <View style={styles.handleRow}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: t.colors.borderStrong },
                ]}
              />
            </View>

            {/* Optional header */}
            {title && (
              <View
                style={[
                  styles.header,
                  {
                    paddingVertical: t.spacing.md,
                    marginBottom: t.spacing.sm,
                    borderBottomColor: t.colors.border,
                  },
                ]}
              >
                <AppText size="subheading" weight="semibold">
                  {title}
                </AppText>
                {onClose && (
                  <TouchableOpacity
                    onPress={close}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <AppText muted>✕</AppText>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Content */}
            <View style={styles.content}>{children}</View>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    );
  },
);

AppBottomSheet.displayName = 'AppBottomSheet';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    overflow: 'hidden',
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
});
