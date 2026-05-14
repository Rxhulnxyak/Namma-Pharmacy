import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { ShoppingCart, Plus, ShoppingBag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useDispatch } from 'react-redux';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';

import { addToCart } from '../../store/slices/cartSlice';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const blurhash =
  '|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj[';

export const ProductCard = ({ product }: { product: any }) => {
  const dispatch = useDispatch();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleAddToCart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSpring(0.9, { damping: 10 }, () => {
      scale.value = withSpring(1);
    });
    dispatch(addToCart({
      medicineId: product._id,
      name: product.name,
      genericName: product.genericName || '',
      brand: product.brand || '',
      discount: product.discount || 0,
      image: product.images?.[0]?.url || product.images?.[0] || '',
      price: product.price,
      mrp: product.mrp || product.price,
      quantity: 1,
      requiresPrescription: product.requiresPrescription || false,
      stock: product.stockQuantity || 99,
    }));
  };

  return (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'timing', duration: 400 }}
    >
      <TouchableOpacity 
        activeOpacity={0.9} 
        style={styles.card}
      >
        <View style={styles.imageContainer}>
          {product.discountPercent > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{product.discountPercent}% OFF</Text>
            </View>
          )}
          
          {product.requiresPrescription && (
            <View style={styles.rxBadge}>
              <Text style={styles.rxText}>Rx</Text>
            </View>
          )}

          <Image
            style={styles.image}
            source={{ uri: product.images?.[0]?.url || product.images?.[0] || 'https://via.placeholder.com/150' }}
            placeholder={blurhash}
            contentFit="cover"
            transition={500}
          />
        </View>
        
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.generic} numberOfLines={1}>
            {product.genericName || product.brand || 'General Medicine'}
          </Text>
          
          <View style={styles.bottomRow}>
            <View>
              {product.mrp && product.mrp > product.price && (
                <Text style={styles.mrp}>₹{product.mrp}</Text>
              )}
              <Text style={styles.price}>₹{product.price}</Text>
            </View>
            
            <Animated.View style={animatedStyle}>
              <TouchableOpacity 
                activeOpacity={0.8}
                style={styles.addButton} 
                onPress={handleAddToCart}
              >
                <LinearGradient 
                  colors={[daisyTheme.colors.primary, '#0C2D6B']}
                  style={styles.btnGrad}
                >
                  <Plus size={20} color="#FFF" strokeWidth={3} />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 2,
  },
  discountText: {
    color: '#FFF',
    fontSize: 9,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  rxBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#F59E0B',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  rxText: {
    color: '#FFF',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
    textTransform: 'uppercase',
  },
  info: {
    marginTop: 12,
    paddingHorizontal: 2,
  },
  name: {
    fontSize: 15,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#0C2D6B',
    marginBottom: 2,
  },
  generic: {
    fontSize: 12,
    fontFamily: daisyTheme.fonts.bodyMedium,
    color: '#64748B',
    marginBottom: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  mrp: {
    fontSize: 11,
    fontFamily: daisyTheme.fonts.bodyMedium,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    marginBottom: -2,
  },
  price: {
    fontSize: 18,
    fontFamily: daisyTheme.fonts.heading,
    color: daisyTheme.colors.primary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    overflow: 'hidden',
    ...daisyTheme.shadow.button,
  },
  btnGrad: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
