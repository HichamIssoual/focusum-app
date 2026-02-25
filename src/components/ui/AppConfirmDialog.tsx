import {
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { Dialog, Portal, Button } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

export interface AppConfirmDialogRef {
  show: (opts: {
    title: string;
    message: string;
    confirmLabel?: string;
    destructive?: boolean;
    icon?: keyof typeof MaterialCommunityIcons.glyphMap;
    onConfirm: () => void;
  }) => void;
  close: () => void;
}

export const AppConfirmDialog = forwardRef<AppConfirmDialogRef>((_, ref) => {
  const t = useAppTheme();
  const [visible, setVisible] = useState(false);
  const [opts, setOpts] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    destructive: boolean;
    icon?: keyof typeof MaterialCommunityIcons.glyphMap;
    onConfirm: () => void;
  }>({
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    destructive: false,
    onConfirm: () => {},
  });

  useImperativeHandle(ref, () => ({
    show: (o) => {
      setOpts({
        title: o.title,
        message: o.message,
        confirmLabel: o.confirmLabel ?? 'Confirm',
        destructive: o.destructive ?? false,
        icon: o.icon,
        onConfirm: o.onConfirm,
      });
      setVisible(true);
    },
    close: () => setVisible(false),
  }));

  const handleConfirm = useCallback(() => {
    setVisible(false);
    opts.onConfirm();
  }, [opts]);

  const accentColor = opts.destructive ? t.colors.danger : t.colors.accent;
  const dimColor = opts.destructive ? t.colors.dangerDim : t.colors.accentDim;

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={() => setVisible(false)}
        style={[
          styles.dialog,
          {
            backgroundColor: t.colors.surface,
            borderRadius: t.radius.xl,
          },
        ]}
      >
        <View style={styles.content}>
          {/* Icon */}
          {opts.icon && (
            <View
              style={[styles.iconCircle, { backgroundColor: dimColor }]}
            >
              <MaterialCommunityIcons
                name={opts.icon}
                size={28}
                color={accentColor}
              />
            </View>
          )}

          {/* Title */}
          <AppText size="subheading" weight="bold" align="center">
            {opts.title}
          </AppText>

          {/* Message */}
          <AppText
            size="small"
            muted
            align="center"
            style={{ lineHeight: 20, paddingHorizontal: 8 }}
          >
            {opts.message}
          </AppText>

          {/* Actions */}
          <View style={[styles.actions, { marginTop: t.spacing.md }]}>
            <Button
              mode="outlined"
              onPress={() => setVisible(false)}
              style={[
                styles.btn,
                { borderColor: t.colors.border, borderRadius: t.radius.md },
              ]}
              labelStyle={{ color: t.colors.textMuted, fontWeight: '600' }}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleConfirm}
              style={[
                styles.btn,
                {
                  backgroundColor: accentColor,
                  borderRadius: t.radius.md,
                },
              ]}
              labelStyle={{ color: '#fff', fontWeight: '600' }}
            >
              {opts.confirmLabel}
            </Button>
          </View>
        </View>
      </Dialog>
    </Portal>
  );
});

AppConfirmDialog.displayName = 'AppConfirmDialog';

const styles = StyleSheet.create({
  dialog: {
    marginHorizontal: 32,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  btn: {
    flex: 1,
  },
});
