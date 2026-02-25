import { Text, TextProps } from 'react-native';
import { useAppTheme, AppThemeValue } from '@/theme';

type Size = keyof AppThemeValue['typography'];
type Weight = 'regular' | 'medium' | 'semibold' | 'bold';
type Align = 'left' | 'center' | 'right';

interface Props extends TextProps {
  size?: Size;
  weight?: Weight;
  color?: string;
  muted?: boolean;
  subtle?: boolean;
  align?: Align;
  mono?: boolean;
}

const WEIGHT_MAP: Record<Weight, '400' | '500' | '600' | '700'> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const AppText = ({
  size = 'body',
  weight = 'regular',
  color,
  muted,
  subtle,
  align = 'left',
  mono,
  style,
  children,
  ...rest
}: Props) => {
  const t = useAppTheme();
  const textColor =
    color ??
    (subtle
      ? t.colors.textSubtle
      : muted
      ? t.colors.textMuted
      : t.colors.text);

  return (
    <Text
      style={[
        {
          fontSize: t.typography[size],
          fontWeight: WEIGHT_MAP[weight],
          color: textColor,
          textAlign: align,
          fontVariant: mono ? ['tabular-nums'] : undefined,
          fontFamily: mono ? 'monospace' : undefined,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};
