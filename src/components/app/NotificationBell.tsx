import { TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '@/components/ui/AppText';
import { useUnreadCount } from '@/hooks/useNotifications';
import { useAppTheme } from '@/theme';

interface Props {
  tintColor?: string;
}

export const NotificationBell = ({ tintColor }: Props) => {
  const t = useAppTheme();
  const navigation = useNavigation<any>();
  const { data } = useUnreadCount();
  const count = data?.count ?? 0;
  const iconColor = tintColor ?? t.colors.text;

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Notifications')}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={{ marginRight: 4, position: 'relative' }}
      accessibilityLabel={`Notifications${count > 0 ? `, ${count} unread` : ''}`}
      accessibilityRole="button"
    >
      <MaterialCommunityIcons
        name={count > 0 ? 'bell-badge-outline' : 'bell-outline'}
        size={24}
        color={iconColor}
      />
      {count > 0 && (
        <View
          style={{
            position: 'absolute',
            top: -4,
            right: -4,
            minWidth: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: t.colors.danger,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 3,
          }}
        >
          <AppText size="micro" color="#fff" weight="bold">
            {count > 99 ? '99+' : String(count)}
          </AppText>
        </View>
      )}
    </TouchableOpacity>
  );
};
