import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View, ViewProps } from 'react-native';

import { theme, useAppTheme } from '@/theme';

type Props = PropsWithChildren<{
  scroll?: boolean;
  footer?: React.ReactNode;
}> &
  ViewProps;

export const Screen = ({ children, scroll = false, footer, style, ...rest }: Props) => {
  const t = useAppTheme();
  const Container = scroll ? ScrollView : View;

  return (
    <View style={[styles.wrapper, { backgroundColor: t.colors.background }]}>
      <Container
        contentContainerStyle={scroll ? styles.content : undefined}
        style={[styles.container, style]}
        {...rest}
      >
        {children}
      </Container>
      {footer}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg
  },
  content: {
    paddingBottom: theme.spacing.xl
  }
});
