import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme';

interface Props {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: object;
}

export const AppSkeleton = ({
  width = '100%',
  height = 16,
  radius,
  style,
}: Props) => {
  const t = useAppTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    ).start();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius: radius ?? t.radius.sm,
          backgroundColor: t.colors.surfaceAlt,
          opacity,
        },
        style,
      ]}
    />
  );
};
