import {
  View,
  ScrollView,
  RefreshControl,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  keyboardAvoiding?: boolean;
  footer?: React.ReactNode;
  noGutter?: boolean;
}

export const AppScreen = ({
  children,
  scroll,
  refreshing,
  onRefresh,
  style,
  contentStyle,
  keyboardAvoiding,
  footer,
  noGutter,
}: Props) => {
  const insets = useSafeAreaInsets();
  const t = useAppTheme();

  const inner = scroll ? (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[
        styles.content,
        !noGutter && { paddingHorizontal: t.spacing.md },
        {
          paddingBottom: insets.bottom + t.spacing.xl + (footer ? 72 : 0),
        },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing ?? false}
            onRefresh={onRefresh}
            tintColor={t.colors.accent}
            colors={[t.colors.accent]}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.fill,
        styles.content,
        !noGutter && { paddingHorizontal: t.spacing.md },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  const content = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, backgroundColor: t.colors.background },
        style,
      ]}
    >
      {content}
      {footer && (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: insets.bottom || t.spacing.md,
              borderTopColor: t.colors.border,
              backgroundColor: t.colors.background,
              paddingHorizontal: t.spacing.md,
            },
          ]}
        >
          {footer}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  content: { flexGrow: 1 },
  footer: {
    paddingTop: 8,
    borderTopWidth: 1,
  },
});
