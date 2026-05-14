import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './src/store';

import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/auth/ResetPasswordScreen';
import LoginSuccessScreen from './src/screens/auth/LoginSuccessScreen';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import CartScreen from './src/screens/main/CartScreen';
import CheckoutScreen from './src/screens/main/CheckoutScreen';
import PaymentSuccessScreen from './src/screens/main/PaymentSuccessScreen';
import PaymentWebViewScreen from './src/screens/main/PaymentWebViewScreen';
import PaymentFailedScreen from './src/screens/main/PaymentFailedScreen';
import OrderDetailsScreen from './src/screens/main/OrderDetailsScreen';
import OrderInvoiceScreen from './src/screens/main/OrderInvoiceScreen';
import PrescriptionListScreen from './src/screens/main/PrescriptionListScreen';
import PrescriptionDetailScreen from './src/screens/main/PrescriptionDetailScreen';
import UploadPrescriptionScreen from './src/screens/main/UploadPrescriptionScreen';
import PrescriptionSuccessScreen from './src/screens/main/PrescriptionSuccessScreen';
import PrescriptionChatScreen from './src/screens/main/PrescriptionChatScreen';
import PrescriptionScreen from './src/screens/ai/PrescriptionScreen';
import ProductDetailsScreen from './src/screens/main/ProductDetailsScreen';
import { initSocket, disconnectSocket } from './src/services/socket';
import { checkBackendReachable } from './src/utils/networkCheck';

import { registerForPushNotificationsAsync } from './src/utils/notificationUtils';
import { NetworkProvider } from './src/hooks/NetworkContext';
import { OfflineBanner } from './src/components/ui/OfflineBanner';
import { useUpdatePushTokenMutation } from './src/store/api/notificationApi';
import { useAppSelector } from './src/store/hooks';

const Stack = createStackNavigator();

function AppInner() {
  const { token, isAuthenticated } = useAppSelector(state => state.auth);
  const [updatePushToken] = useUpdatePushTokenMutation();
  const [fontsLoaded] = Font.useFonts({
    'PlusJakartaSans-Regular': require('./assets/fonts/PlusJakartaSans_400Regular.ttf'),
    'PlusJakartaSans-Medium': require('./assets/fonts/PlusJakartaSans_500Medium.ttf'),
    'PlusJakartaSans-SemiBold': require('./assets/fonts/PlusJakartaSans_600SemiBold.ttf'),
    'PlusJakartaSans-Bold': require('./assets/fonts/PlusJakartaSans_700Bold.ttf'),
    'PlusJakartaSans-ExtraBold': require('./assets/fonts/PlusJakartaSans_800ExtraBold.ttf'),
    'Outfit_400Regular': require('./assets/fonts/Outfit_400Regular.ttf'),
    'Outfit_600SemiBold': require('./assets/fonts/Outfit_600SemiBold.ttf'),
    'Outfit_700Bold': require('./assets/fonts/Outfit_700Bold.ttf'),
    'Outfit_800ExtraBold': require('./assets/fonts/Outfit_800ExtraBold.ttf'),
  });

  useEffect(() => {
    if (isAuthenticated && token) {
      initSocket(token);
      checkBackendReachable();

      // ✅ Consolidated Registration using robust utility
      registerForPushNotificationsAsync().then(pushToken => {
        if (pushToken) {
          updatePushToken({ token: pushToken })
            .unwrap()
            .then(() => console.log('🚀 Push Token synced with backend'))
            .catch(err => console.error('❌ Push Token sync failed:', err));
        }
      });
    }
    return () => disconnectSocket();
  }, [isAuthenticated, token, updatePushToken]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NetworkProvider>
      <OfflineBanner />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          <Stack.Screen 
            name="LoginSuccess" 
            component={LoginSuccessScreen}
            options={{
              gestureEnabled: false,
            }} 
          />
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="Cart" component={CartScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen name="PaymentWebView" component={PaymentWebViewScreen} />
          <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
          <Stack.Screen name="PaymentFailed" component={PaymentFailedScreen} />
          <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
          <Stack.Screen name="OrderInvoice" component={OrderInvoiceScreen} />
          <Stack.Screen name="PrescriptionList" component={PrescriptionListScreen} />
          <Stack.Screen name="PrescriptionDetail" component={PrescriptionDetailScreen} />
          <Stack.Screen name="UploadPrescription" component={UploadPrescriptionScreen} />
          <Stack.Screen name="PrescriptionSuccess" component={PrescriptionSuccessScreen} />
          <Stack.Screen name="PrescriptionChat" component={PrescriptionChatScreen} />
          <Stack.Screen name="Prescription" component={PrescriptionScreen} />
          <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
        </Stack.Navigator>
        <StatusBar style="dark" />
      </NavigationContainer>
    </NetworkProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <AppInner />
          </GestureHandlerRootView>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}

