import React, { useEffect, memo, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Platform, 
  Dimensions, 
  Animated 
} from 'react-native';
import { MotiView, MotiText } from 'moti';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { Home, ShoppingBag, User, Bot, Package } from 'lucide-react-native';
import { useAppSelector } from '../store/hooks';
import { selectCartCount } from '../store/slices/cartSlice';
import daisyTheme from '../theme/daisyTheme';

const { width } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 72;
const FAB_SIZE = 64;

interface CustomTabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

const CustomTabBar = ({ state, descriptors, navigation }: CustomTabBarProps) => {
  const cartCount = useAppSelector(selectCartCount);
  return (
    <View style={styles.container}>
      <View style={styles.tabBarWrapper}>
        {Platform.OS === 'ios' && (
          <BlurView intensity={85} tint="light" style={StyleSheet.absoluteFill} />
        )}
        
        <View style={styles.content}>
          {state.routes.filter((r: any) => r.name !== 'Notifications').map((route: any, index: number) => {
            const isFocused = state.index === index;
            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate(route.name);
              }
            };

            let IconComponent: any = Home;
            let label = route.name;
            let badgeCount = 0;

            switch (route.name) {
              case 'Home': IconComponent = Home; break;
              case 'Shop': IconComponent = ShoppingBag; badgeCount = cartCount; break;
              case 'AI Bot': IconComponent = Bot; break;
              case 'Orders': IconComponent = Package; break;
              case 'Profile': IconComponent = User; break;
            }

            if (route.name === 'AI Bot') {
              return (
                <TouchableOpacity key={route.key} onPress={onPress} style={styles.tabItem} activeOpacity={0.9}>
                  <View style={styles.fabContainer}>
                    <IconComponent size={28} color="#FFFFFF" strokeWidth={2.5} />
                  </View>
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity key={route.key} onPress={onPress} style={styles.tabItem} activeOpacity={0.7}>
                <View style={[styles.iconWrapper, isFocused && styles.activeIconWrapper]}>
                  <IconComponent 
                    size={22} 
                    color={isFocused ? daisyTheme.colors.primary : '#94A3B8'} 
                    strokeWidth={isFocused ? 2.5 : 2} 
                  />
                  {badgeCount > 0 && (
                    <View style={styles.badge}><Text style={styles.badgeText}>{badgeCount}</Text></View>
                  )}
                </View>
                {isFocused && (
                  <Text style={styles.tabLabelText}>{label}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    backgroundColor: 'transparent',
  },
  tabBarWrapper: {
    width: width - 32,
    height: TAB_BAR_HEIGHT,
    backgroundColor: Platform.OS === 'ios' ? 'rgba(255, 255, 255, 0.8)' : '#FFFFFF',
    borderRadius: 30,
    flexDirection: 'row',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.15,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(21, 101, 192, 0.05)',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconWrapper: {
    backgroundColor: 'rgba(21, 101, 192, 0.08)',
  },
  tabLabelText: {
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: daisyTheme.colors.primary,
    marginTop: 2,
  },
  fabContainer: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: daisyTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -32,
    ...daisyTheme.shadow.button,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    elevation: 8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: daisyTheme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 9,
    fontFamily: daisyTheme.fonts.bodyBold,
  }
});

export default memo(CustomTabBar);
