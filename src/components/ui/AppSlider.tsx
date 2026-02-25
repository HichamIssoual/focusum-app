import { useRef, useCallback, useMemo } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  View,
} from 'react-native';
import { useAppTheme } from '@/theme';

type Props = {
  min?: number;
  max: number;
  value: number;
  onValueChange: (value: number) => void;
  step?: number;
  trackColor?: string;
  thumbColor?: string;
  height?: number;
};

const THUMB_SIZE = 24;

export const AppSlider = ({
  min = 0,
  max,
  value,
  onValueChange,
  step = 1,
  trackColor,
  thumbColor,
  height = 6,
}: Props) => {
  const t = useAppTheme();
  const tc = trackColor ?? t.colors.accent;
  const thc = thumbColor ?? t.colors.accent;

  const trackWidth = useRef(0);
  const pan = useRef(new Animated.Value(0)).current;

  // Clamp value to range
  const clamp = useCallback(
    (v: number) => {
      const stepped = step > 0 ? Math.round(v / step) * step : v;
      return Math.max(min, Math.min(max, stepped));
    },
    [min, max, step],
  );

  const valueToPosition = useCallback(
    (v: number) => {
      if (max === min) return 0;
      return ((v - min) / (max - min)) * trackWidth.current;
    },
    [min, max],
  );

  const positionToValue = useCallback(
    (x: number) => {
      if (trackWidth.current === 0) return min;
      const ratio = Math.max(0, Math.min(1, x / trackWidth.current));
      return min + ratio * (max - min);
    },
    [min, max],
  );

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      trackWidth.current = e.nativeEvent.layout.width - THUMB_SIZE;
      pan.setValue(valueToPosition(value));
    },
    [value, valueToPosition, pan],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (_, gs) => {
          pan.setOffset(valueToPosition(value));
          pan.setValue(0);
        },
        onPanResponderMove: (_, gs) => {
          const raw = valueToPosition(value) + gs.dx;
          const clamped = Math.max(
            0,
            Math.min(trackWidth.current, raw),
          );
          pan.setValue(clamped - valueToPosition(value));
        },
        onPanResponderRelease: (_, gs) => {
          const raw = valueToPosition(value) + gs.dx;
          const clamped = Math.max(
            0,
            Math.min(trackWidth.current, raw),
          );
          pan.flattenOffset();
          pan.setValue(clamped);
          onValueChange(clamp(positionToValue(clamped)));
        },
      }),
    [value, clamp, positionToValue, valueToPosition, onValueChange, pan],
  );

  // Compute fill ratio for display
  const ratio = max > min ? (value - min) / (max - min) : 0;
  const fillWidth = `${Math.min(100, Math.max(0, ratio * 100))}%` as const;

  return (
    <View
      style={[styles.container, { paddingHorizontal: THUMB_SIZE / 2 }]}
      onLayout={handleLayout}
    >
      {/* Track */}
      <View style={[styles.track, { height, backgroundColor: t.colors.surfaceAlt, borderRadius: height / 2 }]}>
        <View
          style={[
            styles.fill,
            {
              width: fillWidth,
              height,
              backgroundColor: tc,
              borderRadius: height / 2,
            },
          ]}
        />
      </View>

      {/* Thumb */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.thumb,
          {
            width: THUMB_SIZE,
            height: THUMB_SIZE,
            borderRadius: THUMB_SIZE / 2,
            backgroundColor: thc,
            left: pan.interpolate({
              inputRange: [0, Math.max(1, trackWidth.current || 300)],
              outputRange: [0, Math.max(1, trackWidth.current || 300)],
              extrapolate: 'clamp',
            }),
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: THUMB_SIZE + 16,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  thumb: {
    position: 'absolute',
    top: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
});
