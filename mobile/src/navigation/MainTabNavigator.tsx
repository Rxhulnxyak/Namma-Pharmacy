import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Platform } from 'react-native';
import { useAppSelector } from '../store/hooks';
import { selectCartCount } from '../store/slices/cartSlice';
import HomeScreen from '../screens/main/HomeScreen';
import ShopScreen from '../screens/main/ShopScreen';
import OrdersScreen from '../screens/main/OrdersScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import AIBotScreen from '../screens/main/AIBotScreen';
import { FloatingCartBar } from '../components/ui/FloatingCartBar';
import NotificationScreen from '../screens/main/NotificationScreen';
import CustomTabBar from './CustomTabBar';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  const renderTabBar = React.useCallback(
    (props: any) => <CustomTabBar {...props} />,
    []
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <Tab.Navigator
        tabBar={renderTabBar}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Shop" component={ShopScreen} />
        <Tab.Screen name="AI Bot" component={AIBotScreen} />
        <Tab.Screen name="Orders" component={OrdersScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
        <Tab.Screen 
          name="Notifications" 
          component={NotificationScreen}
          options={{
            tabBarButton: () => null,
          }}
        />
      </Tab.Navigator>
      <FloatingCartBar />
    </View>
  );
};

export default React.memo(MainTabNavigator);
