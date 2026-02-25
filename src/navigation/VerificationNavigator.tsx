import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { VerifyEmailScreen } from '@/screens/auth/VerifyEmailScreen';

export type VerificationStackParamList = {
  VerifyEmail: undefined;
};

const Stack = createNativeStackNavigator<VerificationStackParamList>();

export const VerificationNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'fade'
    }}
  >
    <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
  </Stack.Navigator>
);
