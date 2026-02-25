import { Calendar, CalendarProps } from 'react-native-calendars';
import { useAppTheme } from '@/theme';

export const AppCalendar = (props: CalendarProps) => {
  const t = useAppTheme();
  const calTheme = {
    backgroundColor: t.colors.surface,
    calendarBackground: t.colors.surface,
    textSectionTitleColor: t.colors.textMuted,
    selectedDayBackgroundColor: t.colors.accent,
    selectedDayTextColor: '#FFFFFF',
    todayTextColor: t.colors.accentSoft,
    dayTextColor: t.colors.text,
    textDisabledColor: t.colors.textSubtle,
    dotColor: t.colors.accent,
    selectedDotColor: '#FFFFFF',
    arrowColor: t.colors.accent,
    monthTextColor: t.colors.text,
    indicatorColor: t.colors.accent,
    textDayFontSize: t.typography.small,
    textMonthFontSize: t.typography.body,
    textDayHeaderFontSize: t.typography.micro,
  };
  return <Calendar theme={calTheme} {...props} />;
};
