import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  title: string;
  action?: React.ReactNode;
  style?: object;
}

export const SectionHeader = ({ title, action, style }: Props) => {
  const t = useAppTheme();
  return (
    <View
      style={[styles.row, { marginBottom: t.spacing.sm }, style]}
    >
      <AppText size="subheading" weight="semibold">
        {title}
      </AppText>
      {action}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
