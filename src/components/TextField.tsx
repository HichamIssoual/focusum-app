import { forwardRef } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { AppText } from './AppText';
import { theme, useAppTheme } from '@/theme';

type Props = TextInputProps & {
  label: string;
  helperText?: string;
};

export const TextField = forwardRef<TextInput, Props>(
  ({ label, helperText, style, ...rest }, ref) => {
    const t = useAppTheme();
    return (
      <View style={styles.container}>
        <AppText weight="medium" size="small" style={styles.label}>
          {label}
        </AppText>
        <TextInput
          ref={ref}
          placeholderTextColor={t.colors.textMuted}
          style={[
            styles.input,
            {
              borderColor: t.colors.border,
              color: t.colors.text,
              backgroundColor: t.colors.surface,
            },
            style,
          ]}
          {...rest}
        />
        {helperText ? (
          <AppText size="small" muted>
            {helperText}
          </AppText>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    width: '100%'
  },
  label: {
    marginBottom: theme.spacing.xs
  },
  input: {
    borderWidth: 1,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  }
});

TextField.displayName = 'TextField';
