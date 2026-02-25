import { forwardRef } from 'react';
import { View, TextInput, TextInputProps } from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

interface Props extends TextInputProps {
  label?: string;
  helper?: string;
  error?: string;
}

export const AppTextInput = forwardRef<TextInput, Props>(
  ({ label, helper, error, style, ...rest }, ref) => {
    const t = useAppTheme();
    return (
      <View style={{ gap: t.spacing.xs }}>
        {label && (
          <AppText
            size="small"
            weight="medium"
            color={error ? t.colors.danger : t.colors.textMuted}
            style={{ marginBottom: 2 }}
          >
            {label}
          </AppText>
        )}
        <TextInput
          ref={ref}
          placeholderTextColor={t.colors.textSubtle}
          style={[
            {
              height: 48,
              borderRadius: t.radius.md,
              borderWidth: 1,
              borderColor: error ? t.colors.danger + '88' : t.colors.border,
              backgroundColor: t.colors.surfaceAlt,
              color: t.colors.text,
              paddingHorizontal: t.spacing.md,
              fontSize: t.typography.body,
            },
            style,
          ]}
          {...rest}
        />
        {(helper || error) && (
          <AppText
            size="micro"
            color={error ? t.colors.danger : t.colors.textSubtle}
            style={{ marginTop: 2 }}
          >
            {error ?? helper}
          </AppText>
        )}
      </View>
    );
  },
);

AppTextInput.displayName = 'AppTextInput';
