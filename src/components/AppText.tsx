import { PropsWithChildren } from 'react';
import { Text, TextProps } from 'react-native';

import { useAppTheme } from '@/theme';

type AppTextProps = TextProps & {
  muted?: boolean;
  weight?: 'regular' | 'medium' | 'bold';
  size?: 'body' | 'small' | 'heading' | 'subheading';
};

export const AppText = ({
  children,
  style,
  muted = false,
  weight = 'regular',
  size = 'body',
  ...rest
}: PropsWithChildren<AppTextProps>) => {
  const t = useAppTheme();
  return (
    <Text
      style={[
        {
          color: muted ? t.colors.textMuted : t.colors.text,
          fontSize: t.typography[size],
          fontWeight: weight === 'bold' ? '700' : weight === 'medium' ? '600' : '400'
        },
        style
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};
