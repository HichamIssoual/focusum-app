import { Platform, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRef, useState } from 'react';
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
  value: Date | null;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
};

function fmt(d: Date) {
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const AppDatePicker = ({
  label,
  placeholder = 'Pick a date',
  value,
  onChange,
  minimumDate,
  maximumDate,
  disabled,
}: Props) => {
  const t = useAppTheme();
  const [iosOpen, setIosOpen] = useState(false);
  const sheetRef = useRef<AppBottomSheetRef>(null);
  const draft = useRef<Date>(value ?? new Date());

  const open = () => {
    if (disabled) return;
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: value ?? new Date(),
        mode: 'date',
        onChange: (_e, d) => {
          if (d) onChange(d);
        },
        minimumDate,
        maximumDate,
      });
    } else {
      draft.current = value ?? new Date();
      setIosOpen(true);
      sheetRef.current?.expand();
    }
  };

  const confirmIos = () => {
    onChange(draft.current);
    setIosOpen(false);
    sheetRef.current?.close();
  };

  const cancelIos = () => {
    setIosOpen(false);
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
          name="calendar-outline"
          size={18}
          color={t.colors.textSubtle}
        />
        <AppText
          style={{ flex: 1 }}
          color={value ? t.colors.text : t.colors.textSubtle}
        >
          {value ? fmt(value) : placeholder}
        </AppText>
        {value && (
          <MaterialCommunityIcons
            name="close-circle"
            size={16}
            color={t.colors.textSubtle}
            onPress={() => onChange(new Date(NaN))}
          />
        )}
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
            mode="date"
            display="spinner"
            minimumDate={minimumDate}
            maximumDate={maximumDate}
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
