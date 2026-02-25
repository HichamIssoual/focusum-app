import { View, ViewProps, TouchableOpacity } from 'react-native';
import { useAppTheme } from '@/theme';

interface Props extends ViewProps {
  onPress?: () => void;
  onLongPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
  accentColor?: string;
  accentSide?: boolean;
}

export const AppCard = ({
  onPress,
  onLongPress,
  padded = true,
  elevated,
  accentColor,
  accentSide,
  style,
  children,
  ...rest
}: Props) => {
  const t = useAppTheme();
  const Container = onPress || onLongPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.75}
      style={[
        {
          backgroundColor: elevated ? t.colors.surfaceAlt : t.colors.surface,
          borderRadius: t.radius.lg,
          borderWidth: 1,
          borderColor: elevated ? t.colors.borderStrong : t.colors.border,
          overflow: 'hidden',
          ...(padded ? { padding: t.spacing.md } : {}),
        },
        style,
      ]}
      {...(onPress || onLongPress ? {} : (rest as any))}
    >
      {accentSide && accentColor && (
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            borderTopLeftRadius: t.radius.lg,
            borderBottomLeftRadius: t.radius.lg,
            backgroundColor: accentColor,
          }}
        />
      )}
      <View style={accentSide && accentColor ? { marginLeft: t.spacing.sm } : undefined}>
        {children}
      </View>
    </Container>
  );
};
