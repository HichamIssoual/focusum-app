import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppBottomSheet, AppBottomSheetRef } from './AppBottomSheet';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';

export type ActionSheetAction = {
  label: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  destructive?: boolean;
  onPress: () => void;
};

export interface AppActionSheetRef {
  show: (title: string, actions: ActionSheetAction[]) => void;
  close: () => void;
}

export const AppActionSheet = forwardRef<AppActionSheetRef>((_, ref) => {
  const t = useAppTheme();
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const [title, setTitle] = useState('');
  const [actions, setActions] = useState<ActionSheetAction[]>([]);

  useImperativeHandle(ref, () => ({
    show: (t, a) => {
      setTitle(t);
      setActions(a);
      sheetRef.current?.expand();
    },
    close: () => sheetRef.current?.close(),
  }));

  const handleAction = useCallback(
    (action: ActionSheetAction) => {
      sheetRef.current?.close();
      // Small delay so sheet closes before action executes
      setTimeout(() => action.onPress(), 200);
    },
    [],
  );

  return (
    <AppBottomSheet ref={sheetRef} snapPoints={['38%']} title={title}>
      <View style={[styles.content, { paddingHorizontal: t.spacing.md }]}>
        {actions.map((action, i) => {
          const color = action.destructive ? t.colors.danger : t.colors.text;
          const bgColor = action.destructive
            ? t.colors.dangerDim
            : t.colors.surfaceAlt;
          return (
            <Pressable
              key={i}
              onPress={() => handleAction(action)}
              style={({ pressed }) => [
                styles.actionRow,
                {
                  backgroundColor: pressed ? bgColor : 'transparent',
                  borderRadius: t.radius.md,
                  paddingVertical: 14,
                  paddingHorizontal: t.spacing.md,
                },
              ]}
            >
              {action.icon && (
                <View
                  style={[
                    styles.actionIconBox,
                    {
                      backgroundColor: bgColor,
                      borderRadius: t.radius.sm,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={action.icon}
                    size={20}
                    color={color}
                  />
                </View>
              )}
              <AppText weight="medium" color={color} style={{ flex: 1 }}>
                {action.label}
              </AppText>
              <MaterialCommunityIcons
                name="chevron-right"
                size={18}
                color={t.colors.textSubtle}
              />
            </Pressable>
          );
        })}

        {/* Cancel */}
        <Pressable
          onPress={() => sheetRef.current?.close()}
          style={({ pressed }) => [
            styles.cancelRow,
            {
              backgroundColor: pressed
                ? t.colors.surfaceAlt
                : t.colors.surface,
              borderRadius: t.radius.md,
              borderColor: t.colors.border,
              marginTop: t.spacing.sm,
              paddingVertical: 14,
            },
          ]}
        >
          <AppText weight="semibold" color={t.colors.textMuted} align="center">
            Cancel
          </AppText>
        </Pressable>
      </View>
    </AppBottomSheet>
  );
});

AppActionSheet.displayName = 'AppActionSheet';

const styles = StyleSheet.create({
  content: { flex: 1, gap: 4 },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelRow: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
