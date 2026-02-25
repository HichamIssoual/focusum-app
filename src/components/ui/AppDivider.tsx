import { View } from 'react-native';
import { useAppTheme, AppThemeValue } from '@/theme';

interface Props {
  spacing?: keyof AppThemeValue['spacing'];
  color?: string;
}

export const AppDivider = ({ spacing = 'md', color }: Props) => {
  const t = useAppTheme();
  return (
    <View
      style={{
        height: 1,
        marginVertical: t.spacing[spacing],
        backgroundColor: color ?? t.colors.border,
      }}
    />
  );
};
