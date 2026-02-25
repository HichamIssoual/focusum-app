import { Platform, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRef } from 'react';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from './AppText';
import { AppBottomSheet, AppBottomSheetRef } from './AppBottomSheet';
import { useAppTheme } from '@/theme';

type Props = {
  label?: string;
  placeholder?: string;
  value: string | null; // "HH:MM" | null
  onChange: (hhmm: string) => void;
  disabled?: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');

function hhmmToDate(hhmm: string | null): Date {
  const d = new Date();
  if (!hhmm) return d;
  const [h, m] = hhmm.split(':').map(Number);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d;
}

function dateToHHMM(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const AppTimePicker = ({
  label,
  placeholder = 'Pick a time',
  value,
  onChange,
  disabled,
}: Props) => {
  const t = useAppTheme();
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const draft = useRef<Date>(hhmmToDate(value));

  const open = () => {
    if (disabled) return;
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: hhmmToDate(value),
        mode: 'time',
        is24Hour: true,
        onChange: (_e, d) => {
          if (d) onChange(dateToHHMM(d));
        },
      });
    } else {
      draft.current = hhmmToDate(value);
      sheetRef.current?.expand();
    }
  };

  const confirmIos = () => {
    onChange(dateToHHMM(draft.current));
    sheetRef.current?.close();
  };

  const cancelIos = () => {
    sheetRef.current?.close();
  };

  return (
    <>
      {label && (
        <AppText size="small" muted style={{ marginBottom: 4 }}>
          {label}
        </AppText>
      )}
      <TouchableOpacity
        onPress={open}
        activeOpacity={0.7}
        disabled={disabled}
        style={[
          styles.trigger,
          {
            borderColor: t.colors.border,
            borderRadius: t.radius.sm,
            paddingVertical: t.spacing.sm,
            paddingHorizontal: t.spacing.md,
            backgroundColor: t.colors.surface,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <MaterialCommunityIcons
          name="clock-outline"
          size={18}
          color={t.colors.textSubtle}
        />
        <AppText
          style={{ flex: 1 }}
          color={value ? t.colors.text : t.colors.textSubtle}
        >
          {value ?? placeholder}
        </AppText>
        <MaterialCommunityIcons
          name="chevron-down"
          size={16}
          color={t.colors.textSubtle}
        />
      </TouchableOpacity>

      {/* iOS sheet picker */}
      {Platform.OS === 'ios' && (
        <AppBottomSheet
          ref={sheetRef}
          onClose={cancelIos}
          snapPoints={['34%']}
        >
          <View
            style={[
              styles.iosHeader,
              { borderBottomColor: t.colors.border },
            ]}
          >
            <TouchableOpacity onPress={cancelIos}>
              <AppText color={t.colors.textMuted}>Cancel</AppText>
            </TouchableOpacity>
            <TouchableOpacity onPress={confirmIos}>
              <AppText weight="semibold" color={t.colors.accent}>
                Done
              </AppText>
            </TouchableOpacity>
          </View>
          <DateTimePicker
            value={draft.current}
            mode="time"
            display="spinner"
            is24Hour
            onChange={(_e, d) => {
              if (d) draft.current = d;
            }}
            style={{ flex: 1 }}
            textColor={t.colors.text}
            locale="en"
          />
        </AppBottomSheet>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
  iosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
