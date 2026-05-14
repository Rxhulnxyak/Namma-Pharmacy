import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Pressable, Alert, Platform } from 'react-native';
import { Image } from 'expo-image';
import { Plus, Minus, Heart, Star, ShoppingBag, Sparkles } from 'lucide-react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withSequence, 
  withTiming 
} from 'react-native-reanimated';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { 
  addToCart, 
  updateQuantity, 
  selectItemQuantity, 
  selectIsInCart 
} from '../../store/slices/cartSlice';
import { toggleWishlist, selectIsWishlisted } from '../../store/slices/wishlistSlice';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 56) / 2;

interface Props {
  product: {
    _id: string;
    name: string;
    genericName: string;
    brand: string;
    image: string;
    price: number;
    mrp: number;
    discount: number;
    stock: number;
    requiresPrescription: boolean;
    isOTC: boolean;
    rating: number;
    reviewCount: number;
    images?: { url: string }[];
  };
  onPress?: () => void;
}

export const MedicineCard = React.memo<Props>(({ product, onPress }) => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  
  const quantity = useAppSelector(selectItemQuantity(product._id));
  const isInCart = useAppSelector(selectIsInCart(product._id));
  const isWishlisted = useAppSelector(selectIsWishlisted(product._id));

  const buttonScale = useSharedValue(1);
  const buttonWidth = useSharedValue(IsInCartWidth(isInCart));

  function IsInCartWidth(active: boolean) {
    return active ? 100 : 44;
  }

  useEffect(() => {
    buttonWidth.value = withSpring(isInCart ? 100 : 44, {
      damping: 15,
      stiffness: 150
    });
  }, [isInCart]);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    width: buttonWidth.value,
    transform: [{ scale: buttonScale.value }]
  }));

  const handleAddToCart = useCallback(() => {
    if (product.requiresPrescription) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Alert.alert(
        'Prescription Required',
        'This item requires a verified doctor prescription.',
        [
          { 
            text: 'Upload Now', 
            onPress: () => navigation.navigate('UploadPrescription', { productId: product._id }) 
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }
    
    dispatch(addToCart({
      medicineId: product._id,
      name: product.name,
      genericName: product.genericName,
      brand: product.brand,
      image: product.image || product.images?.[0]?.url || '',
      price: product.price,
      mrp: product.mrp,
      discount: product.discount,
      quantity: 1,
      stock: product.stock,
      requiresPrescription: product.requiresPrescription,
    }));
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    buttonScale.value = withSequence(
      withTiming(0.9, { duration: 100 }),
      withSpring(1)
    );
  }, [product, dispatch, navigation]);

  const handleIncrement = useCallback(() => {
    if (quantity >= product.stock) {
      Alert.alert('Stock Limit', 'Max available stock reached');
      return;
    }
    dispatch(updateQuantity({ medicineId: product._id, quantity: quantity + 1 }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [quantity, product.stock, dispatch]);

  const handleDecrement = useCallback(() => {
    dispatch(updateQuantity({ medicineId: product._id, quantity: quantity - 1 }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [quantity, dispatch]);

  const handleToggleWishlist = useCallback(() => {
    dispatch(toggleWishlist({
        medicineId: product._id,
        name: product.name,
        genericName: product.genericName,
        brand: product.brand,
        image: product.image || product.images?.[0]?.url || '',
        price: product.price,
        mrp: product.mrp,
        discount: product.discount,
        quantity: 1,
        stock: product.stock,
        requiresPrescription: product.requiresPrescription,
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [product, dispatch]);

  const isOutOfStock = product.stock <= 0;

  return (
    <MotiView 
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'timing', duration: 400 }}
      style={[styles.container, isOutOfStock && { opacity: 0.8 }]}
    >
      <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
        <View style={styles.imageWrapper}>
          <Image 
            source={{ uri: product.image || product.images?.[0]?.url || 'https://via.placeholder.com/150' }} 
            style={styles.image}
            contentFit="contain"
            transition={500}
            cachePolicy="memory-disk"
          />
          
          <View style={styles.topBadges}>
            {product.discount > 0 && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{product.discount}% OFF</Text>
              </View>
            )}
            {product.requiresPrescription && (
              <View style={styles.rxBadge}>
                <Text style={styles.rxText}>Rx</Text>
              </View>
            )}
          </View>

          <TouchableOpacity 
            style={styles.wishlistBtn} 
            onPress={handleToggleWishlist}
            activeOpacity={0.7}
          >
            <Heart 
              size={18} 
              color={isWishlisted ? daisyTheme.colors.error : '#CBD5E1'} 
              fill={isWishlisted ? daisyTheme.colors.error : 'none'} 
              strokeWidth={isWishlisted ? 0 : 2.5}
            />
          </TouchableOpacity>

          {isOutOfStock && (
            <View style={styles.oosOverlay}>
              <View style={styles.oosBadge}>
                <Text style={styles.oosText}>OUT OF STOCK</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.info}>
          <View style={styles.ratingRow}>
            <Star size={10} color="#F59E0B" fill="#F59E0B" />
            <Text style={styles.ratingText}>{product.rating || '4.8'}</Text>
            <View style={styles.dot} />
            <Text style={styles.reviewText}>{product.reviewCount || '240'}+ reviews</Text>
          </View>
          
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.generic} numberOfLines={1}>
            {product.genericName || product.brand || 'Nexus Healthcare'}
          </Text>

          <View style={styles.priceRow}>
            <View>
              {product.mrp > product.price && (
                <Text style={styles.mrp}>₹{product.mrp}</Text>
              )}
              <Text style={styles.price}>₹{product.price}</Text>
            </View>

            <View style={styles.actionBlock}>
              {isOutOfStock ? (
                <TouchableOpacity style={styles.notifyBtn}>
                  <Text style={styles.notifyText}>Notify Me</Text>
                </TouchableOpacity>
              ) : !isInCart ? (
                <Animated.View style={animatedButtonStyle}>
                  <TouchableOpacity activeOpacity={0.8} onPress={handleAddToCart} style={styles.addBtn}>
                    <LinearGradient 
                      colors={[daisyTheme.colors.primary, '#0C2D6B']}
                      style={styles.btnGrad}
                    >
                      <Plus size={22} color="#FFFFFF" strokeWidth={3} />
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              ) : (
                <Animated.View style={[styles.qtySelector, animatedButtonStyle]}>
                  <TouchableOpacity onPress={handleDecrement} style={styles.qtyBtn}>
                    <Minus size={14} color="#0C2D6B" strokeWidth={3} />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{quantity}</Text>
                  <TouchableOpacity onPress={handleIncrement} style={styles.qtyBtn}>
                    <Plus size={14} color="#0C2D6B" strokeWidth={3} />
                  </TouchableOpacity>
                </Animated.View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
});

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05
  },
  imageWrapper: {
    height: 140,
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    position: 'relative',
  },
  image: {
    width: '85%',
    height: '85%',
  },
  topBadges: {
    position: 'absolute',
    top: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  discountBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderBottomRightRadius: 12,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  rxBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 4,
    marginTop: 4,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  rxText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  wishlistBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.1,
  },
  oosOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  oosBadge: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  oosText: {
    color: 'white',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  info: { gap: 2 },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 11,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#B45309',
    marginLeft: 4,
  },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CBD5E1', marginHorizontal: 6 },
  reviewText: {
    fontSize: 11,
    color: '#94A3B8',
    fontFamily: daisyTheme.fonts.bodyMedium,
  },
  name: {
    fontSize: 16,
    fontFamily: daisyTheme.fonts.heading,
    color: '#0C2D6B',
    letterSpacing: -0.2,
  },
  generic: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: daisyTheme.fonts.bodyMedium,
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  mrp: {
    fontSize: 11,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    fontFamily: daisyTheme.fonts.bodyMedium,
    marginBottom: -2,
  },
  price: {
    fontSize: 19,
    fontFamily: daisyTheme.fonts.heading,
    color: daisyTheme.colors.primary,
  },
  actionBlock: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: 'hidden',
    ...daisyTheme.shadow.button,
  },
  btnGrad: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtySelector: {
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.03
  },
  qtyBtn: {
    width: 32,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 16,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#0C2D6B',
  },
  notifyBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  notifyText: {
    fontSize: 12,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#64748B',
  },
});

export default MedicineCard;
