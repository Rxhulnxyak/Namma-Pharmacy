import React, { useEffect, useRef } from 'react';
import {
  View, Text, Pressable, StyleSheet, Dimensions, Platform
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring,
  interpolate, Extrapolation
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { ShoppingBag, ChevronRight, Package, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';

import { RootState } from '../../store';
import daisyTheme from '../../theme/daisyTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const FloatingCartBar = () => {
  const navigation = useNavigation<any>();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const translateY = useSharedValue(120);
  const scale = useSharedValue(0.95);
  const prevCount = useRef(0);

  const itemCount = cartItems.reduce((sum: number, i: any) => sum + i.quantity, 0);
  const total = cartItems.reduce((sum: number, i: any) => sum + (i.price * i.quantity), 0);
  const savings = cartItems.reduce((sum: number, i: any) => sum + ((i.mrp - i.price) * i.quantity), 0);

  // Show/hide animation
  useEffect(() => {
    if (itemCount > 0) {
      translateY.value = withSpring(0, { damping: 18, stiffness: 200 });
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    } else {
      translateY.value = withSpring(120, { damping: 20, stiffness: 200 });
      scale.value = withSpring(0.95);
    }
  }, [itemCount]);

  // Bounce when item count increases
  useEffect(() => {
    if (itemCount > prevCount.current && itemCount > 0) {
      scale.value = withSpring(1.06, { damping: 8, stiffness: 400 }, () => {
        scale.value = withSpring(1, { damping: 12, stiffness: 300 });
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    prevCount.current = itemCount;
  }, [itemCount]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: interpolate(translateY.value, [0, 80], [1, 0], Extrapolation.CLAMP),
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Cart');
  };

  if (itemCount === 0) return null;

  const previewItems = cartItems.slice(0, 3);
  const extraCount = cartItems.length - 3;

  return (
    <Animated.View style={[styles.wrapper, animatedStyle]}>
      <Pressable
        onPress={handlePress}
        style={styles.pressable}
      >
        <BlurView intensity={Platform.OS === 'ios' ? 80 : 100} tint="dark" style={styles.blurContainer}>
          <LinearGradient 
            colors={['rgba(12, 45, 107, 0.85)', 'rgba(30, 64, 175, 0.9)']} 
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 1 }} 
            style={styles.gradient}
          >
            {/* LEFT: Item thumbnails stack */}
            <View style={styles.left}>
              <View style={styles.thumbnailStack}>
                {previewItems.map((item: any, index: number) => (
                  <View
                    key={item.medicineId || index}
                    style={[styles.thumbnail, { left: index * 18, zIndex: 10 - index }]}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={styles.thumbnailImage}
                      contentFit="cover"
                    />
                  </View>
                ))}
                {extraCount > 0 && (
                  <View style={[styles.thumbnail, styles.extraBadge, { left: 3 * 18, zIndex: 1 }]}>
                    <Text style={styles.extraText}>+{extraCount}</Text>
                  </View>
                )}
              </View>
              <MotiView 
                from={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                key={itemCount}
                style={styles.badge}
              >
                <Text style={styles.badgeText}>{itemCount}</Text>
              </MotiView>
            </View>
  
            {/* CENTER: Checkout label */}
            <View style={styles.center}>
              <View style={styles.row}>
                <Text style={styles.cartLabel}>View Cart</Text>
                <ChevronRight size={16} color="rgba(255,255,255,0.7)" style={{ marginLeft: 2 }} />
              </View>
              {savings > 0 ? (
                <View style={styles.savingsRow}>
                  <Sparkles size={10} color="#4ADE80" />
                  <Text style={styles.savingsText}>Saved ₹{savings.toFixed(0)}</Text>
                </View>
              ) : (
                <Text style={styles.itemCountText}>{itemCount} {itemCount === 1 ? 'item' : 'items'} added</Text>
              )}
            </View>
  
            {/* RIGHT: Price */}
            <View style={styles.right}>
              <View style={styles.priceContainer}>
                <Text style={styles.currency}>₹</Text>
                <Text style={styles.totalAmount}>{total.toFixed(0)}</Text>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 100 : 85,
    zIndex: 9999,
    borderRadius: 24,
    ...daisyTheme.shadow.button,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  pressable: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  blurContainer: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    minHeight: 76,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 85,
  },
  thumbnailStack: {
    flexDirection: 'row',
    height: 38,
    width: 60,
  },
  thumbnail: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#0C2D6B',
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  extraBadge: {
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  extraText: {
    color: '#1E40AF',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  badge: {
    position: 'absolute',
    top: -8,
    left: 42,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  center: {
    flex: 1,
    paddingLeft: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartLabel: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: daisyTheme.fonts.heading,
  },
  itemCountText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    marginTop: 1,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  savingsText: {
    color: '#4ADE80',
    fontSize: 11,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  currency: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontFamily: daisyTheme.fonts.bodyBold,
    marginRight: 2,
  },
  totalAmount: {
    color: '#FFF',
    fontSize: 20,
    fontFamily: daisyTheme.fonts.heading,
  },
});
