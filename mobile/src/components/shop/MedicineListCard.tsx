import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Plus, Minus, Heart, ShoppingBag, Info, AlertTriangle } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import daisyTheme from '../../theme/daisyTheme';

interface MedicineListCardProps {
  product: any;
  onPress: () => void;
  onAddToCart: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  quantity: number;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
}

export const MedicineListCard = React.memo<MedicineListCardProps>(({
  product,
  onPress,
  onAddToCart,
  onIncrement,
  onDecrement,
  quantity,
  isWishlisted,
  onToggleWishlist
}) => {
  const navigation = useNavigation<any>();
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const handlePressIn = () => { 
    scale.value = withSpring(0.97, { damping: 15 }); 
  };
  const handlePressOut = () => { 
    scale.value = withSpring(1, { damping: 15 }); 
  };

  const imageUri = product.image || 'https://via.placeholder.com/150';
  const isOutOfStock = !product.inStock || product.stock === 0;

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity 
        style={styles.inner}
        activeOpacity={1} 
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.imageWrapper}>
          <Image 
            source={{ uri: imageUri }} 
            style={styles.image} 
            contentFit="contain" 
            transition={500}
            cachePolicy="memory-disk"
          />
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

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
            <TouchableOpacity 
              activeOpacity={0.7}
              onPress={(e) => { 
                e.stopPropagation(); 
                onToggleWishlist(); 
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={styles.wishBtn}
            >
              <Heart 
                size={18} 
                color={isWishlisted ? daisyTheme.colors.error : '#CBD5E1'} 
                fill={isWishlisted ? daisyTheme.colors.error : 'none'} 
                strokeWidth={isWishlisted ? 0 : 2.5}
              />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.generic} numberOfLines={1}>
            {product.genericName || 'General Healthcare'} • {product.brand || 'Nexus'}
          </Text>

          <View style={styles.midRow}>
            <View style={styles.priceRow}>
              <Text style={styles.price}>₹{product.price}</Text>
              {product.mrp > product.price && (
                <Text style={styles.mrp}>₹{product.mrp}</Text>
              )}
            </View>
            
            {!isOutOfStock && product.stock < 20 && (
              <MotiView 
                from={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={styles.stockBadge}
              >
                <AlertTriangle size={10} color="#B45309" />
                <Text style={styles.stockText}>Low Stock</Text>
              </MotiView>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.deliveryBadge}>
              <Text style={styles.deliveryText}>Delivery in 15-20 mins</Text>
            </View>

            <View style={styles.actionArea}>
              {isOutOfStock ? (
                <View style={styles.outBtn}>
                  <Text style={styles.outText}>Out of Stock</Text>
                </View>
              ) : quantity === 0 ? (
                <TouchableOpacity 
                  activeOpacity={0.8}
                  style={styles.addBtn} 
                  onPress={(e) => { 
                    e.stopPropagation(); 
                    if (product.requiresPrescription) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      Alert.alert(
                        'Prescription Required',
                        'This medicine requires a valid prescription for order processing.',
                        [
                          { 
                            text: 'Upload Now', 
                            onPress: () => navigation.navigate('UploadPrescription', { productId: product._id }) 
                          },
                          { text: 'Cancel', style: 'cancel' }
                        ]
                      );
                    } else {
                      onAddToCart(); 
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }
                  }}
                >
                  <LinearGradient 
                    colors={[daisyTheme.colors.primary, '#0C2D6B']}
                    style={styles.btnGrad}
                  >
                    <Plus size={18} color="#FFF" strokeWidth={3} />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <MotiView 
                  from={{ width: 44, opacity: 0 }} 
                  animate={{ width: 100, opacity: 1 }} 
                  style={styles.stepper}
                >
                  <TouchableOpacity 
                    onPress={(e) => { 
                      e.stopPropagation(); 
                      onDecrement(); 
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }} 
                    style={styles.sBtn}
                  >
                    <Minus size={14} color="#0C2D6B" strokeWidth={3} />
                  </TouchableOpacity>
                  <Text style={styles.qText}>{quantity}</Text>
                  <TouchableOpacity 
                    onPress={(e) => { 
                      e.stopPropagation(); 
                      onIncrement(); 
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }} 
                    style={styles.sBtn}
                  >
                    <Plus size={14} color="#0C2D6B" strokeWidth={3} />
                  </TouchableOpacity>
                </MotiView>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    marginBottom: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05
  },
  inner: { 
    flexDirection: 'row', 
    gap: 16,
    alignItems: 'center'
  },
  imageWrapper: {
    width: 100,
    height: 100,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {
    width: '80%',
    height: '80%',
  },
  discountBadge: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    backgroundColor: '#EF4444',
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderBottomRightRadius: 12,
  },
  discountText: { 
    color: '#FFF', 
    fontSize: 9, 
    fontFamily: daisyTheme.fonts.bodyBold 
  },
  rxBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  rxText: {
    color: '#FFF',
    fontSize: 9,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  content: { flex: 1, gap: 2 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { 
    fontSize: 16, 
    fontFamily: daisyTheme.fonts.heading, 
    color: '#0C2D6B', 
    flex: 1 
  },
  wishBtn: { 
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  generic: { 
    fontSize: 12, 
    color: '#64748B', 
    fontFamily: daisyTheme.fonts.bodyMedium, 
    marginBottom: 4 
  },
  midRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { 
    fontSize: 19, 
    fontFamily: daisyTheme.fonts.heading, 
    color: daisyTheme.colors.primary 
  },
  mrp: { 
    fontSize: 12, 
    color: '#94A3B8', 
    textDecorationLine: 'line-through', 
    fontFamily: daisyTheme.fonts.bodyMedium 
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stockText: { 
    fontSize: 10, 
    fontFamily: daisyTheme.fonts.bodyBold, 
    color: '#B45309' 
  },
  footer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 4 
  },
  deliveryBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deliveryText: {
    color: '#15803D',
    fontSize: 11,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  actionArea: {
    minWidth: 44,
    alignItems: 'flex-end',
  },
  addBtn: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    overflow: 'hidden',
    ...daisyTheme.shadow.button
  },
  btnGrad: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepper: { 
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
  sBtn: { width: 32, height: '100%', justifyContent: 'center', alignItems: 'center' },
  qText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  outBtn: { 
    paddingHorizontal: 12, 
    paddingVertical: 8, 
    backgroundColor: '#F1F5F9', 
    borderRadius: 10 
  },
  outText: { 
    fontSize: 11, 
    fontFamily: daisyTheme.fonts.bodyBold, 
    color: '#94A3B8' 
  },
});
