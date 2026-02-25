import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

export const FullScreenLoader = () => {
  const t = useAppTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const iconScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: t.colors.background }]}>
      <Animated.View
        style={[
          styles.inner,
          { opacity, transform: [{ translateY }, { scale: iconScale }] },
        ]}
      >
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: t.colors.accent + '18',
              borderRadius: t.radius.xl,
            },
          ]}
        >
          <MaterialCommunityIcons
            name="timer-outline"
            size={52}
            color={t.colors.accent}
          />
        </View>
        <AppText
          weight="bold"
          style={[styles.appName, { color: t.colors.text }]}
        >
          focusum
        </AppText>
        <AppText size="small" muted style={styles.tagline}>
          focus · track · grow
        </AppText>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appName: {
    fontSize: 28,
    letterSpacing: 1.5,
  },
  tagline: {
    letterSpacing: 0.5,
  },
});
