import { useRef, useCallback } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { HabitType } from '@/types';
import { useAppTheme } from '@/theme';

type Props = {
  completed: boolean;
  type: HabitType;
  onPress: () => void;
  size?: number;
  disabled?: boolean;
};

const TYPE_COLORS = (t: ReturnType<typeof useAppTheme>): Record<HabitType, string> => ({
  SIMPLE: t.colors.success,
  PROGRESS: t.colors.accent,
  ELASTIC: t.colors.purple,
});

export const HabitCheckbox = ({
  completed,
  type,
  onPress,
  size = 28,
  disabled = false,
}: Props) => {
  const t = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const color = TYPE_COLORS(t)[type];

  const handlePress = useCallback(() => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 0.8,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 12,
        stiffness: 200,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  }, [onPress, scale]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={styles.pressable}
    >
      <Animated.View
        style={[
          styles.container,
          {
            width: size + 8,
            height: size + 8,
            transform: [{ scale }],
          },
        ]}
      >
        {completed ? (
          <View
            style={[
              styles.filled,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="check"
              size={size * 0.65}
              color="#fff"
            />
          </View>
        ) : (
          <View
            style={[
              styles.hollow,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                borderColor: color,
              },
            ]}
          />
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hollow: {
    borderWidth: 2.5,
  },
});
