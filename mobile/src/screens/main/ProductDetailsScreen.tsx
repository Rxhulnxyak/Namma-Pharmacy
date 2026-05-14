import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Heart, 
  Star, 
  Info, 
  ShieldCheck, 
  Truck, 
  RefreshCcw,
  Minus,
  Plus,
  Share2
} from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { useGetProductByIdQuery } from '../../store/api/productsApi';
import { useAddToCartMutation, useUpdateCartItemMutation, useRemoveFromCartMutation } from '../../store/api/cartApi';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { toggleWishlist } from '../../store/slices/wishlistSlice';
import { useToggleWishlistMutation } from '../../store/api/wishlistApi';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

const ProductDetailsScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const productId = route.params?.productId;

  const { data: productData, isLoading, isError, refetch } = useGetProductByIdQuery(productId);
  const [addToCart] = useAddToCartMutation();
  const [updateCart] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [toggleWishlistApi] = useToggleWishlistMutation();

  const cartItems = useAppSelector((state) => state.cart.items);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  
  const product = productData?.data;
  const isInCart = cartItems.find(item => item.medicineId === productId);
  const isWishlisted = wishlistItems.includes(productId);

  const [activeImage, setActiveImage] = useState(0);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      await addToCart({ medicineId: product._id, quantity: 1 }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {}
  };

  const handleQuantityChange = async (newQty: number) => {
    if (!product) return;
    if (newQty <= 0) {
      await removeFromCart(product._id).unwrap();
    } else {
      await updateCart({ medicineId: product._id, quantity: newQty }).unwrap();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleWishlist = () => {
    if (!product) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    dispatch(toggleWishlist({
      medicineId: product._id,
      name: product.name,
      genericName: product.genericName,
      brand: product.brand,
      image: product.image || product.images?.[0] || '',
      price: product.price,
      mrp: product.mrp,
      discount: product.discount,
      quantity: 1,
      stock: product.stock,
      requiresPrescription: product.requiresPrescription,
    }));
    toggleWishlistApi({ medicineId: product._id });
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
      </View>
    );
  }

  if (isError || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Oops! Medicine details not found.</Text>
        <TouchableOpacity style={styles.backBtnLarge} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const images = product.images?.length > 0 ? product.images : [product.image];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>
        {/* Header */}
        <View style={[styles.header, { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }]}>
           <LinearGradient 
              colors={['rgba(255,255,255,0.9)', 'transparent']} 
              style={[styles.headerGradient, { paddingTop: insets.top + 10 }]}
           >
              <View style={styles.headerContent}>
                <TouchableOpacity 
                  style={styles.iconBtn} 
                  onPress={() => navigation.goBack()}
                >
                  <ArrowLeft size={24} color="#0C2D6B" />
                </TouchableOpacity>
                <View style={styles.headerRight}>
                  <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
                    <Share2 size={20} color="#0C2D6B" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.iconBtn} 
                    onPress={() => navigation.navigate('Cart')}
                  >
                    <ShoppingCart size={20} color="#0C2D6B" />
                    {cartItems.length > 0 && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{cartItems.length}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
           </LinearGradient>
        </View>

        {/* Image Section */}
        <View style={styles.imageContainer}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const x = e.nativeEvent.contentOffset.x;
              setActiveImage(Math.round(x / width));
            }}
            scrollEventThrottle={16}
          >
            {images.map((img, index) => (
              <Image 
                key={index}
                source={{ uri: img }}
                style={styles.heroImage}
                contentFit="contain"
              />
            ))}
          </ScrollView>
          <View style={styles.pagination}>
            {images.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.dot, 
                  activeImage === index && styles.activeDot
                ]} 
              />
            ))}
          </View>
        </View>

        {/* Info Section */}
        <MotiView 
          from={{ opacity: 0, translateY: 30 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={styles.infoCard}
        >
          <View style={styles.topInfo}>
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandName}>{product.brand}</Text>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.genericName}>{product.genericName}</Text>
              </View>
              <TouchableOpacity onPress={handleWishlist} style={styles.wishlistBtn}>
                <Heart 
                  size={24} 
                  color={isWishlisted ? daisyTheme.colors.error : '#94A3B8'} 
                  fill={isWishlisted ? daisyTheme.colors.error : 'transparent'} 
                />
              </TouchableOpacity>
            </View>

            <View style={styles.ratingRow}>
              <View style={styles.ratingBadge}>
                <Star size={14} color="#FFB01F" fill="#FFB01F" />
                <Text style={styles.ratingText}>{product.rating || 4.5}</Text>
              </View>
              <Text style={styles.reviewText}>({product.reviewCount || 120} Reviews)</Text>
              {product.requiresPrescription && (
                <View style={styles.rxBadge}>
                  <Text style={styles.rxText}>Rx Required</Text>
                </View>
              )}
            </View>

            <View style={styles.priceRow}>
              <View>
                <View style={styles.mainPriceRow}>
                  <Text style={styles.currency}>₹</Text>
                  <Text style={styles.priceValue}>{product.price}</Text>
                  {product.discount > 0 && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>{product.discount}% OFF</Text>
                    </View>
                  )}
                </View>
                <View style={styles.mrpRow}>
                  <Text style={styles.mrpLabel}>MRP </Text>
                  <Text style={styles.mrpValue}>₹{product.mrp}</Text>
                </View>
              </View>
              <View style={styles.packInfo}>
                <Text style={styles.packLabel}>Pack Size</Text>
                <Text style={styles.packValue}>{product.packageSize || '10 Tablets'}</Text>
              </View>
            </View>
          </View>

          {/* Features */}
          <View style={styles.featuresRow}>
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#E8F5E9' }]}>
                <ShieldCheck size={20} color="#2E7D32" />
              </View>
              <Text style={styles.featureText}>100% Authentic</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#E3F2FD' }]}>
                <Truck size={20} color="#1565C0" />
              </View>
              <Text style={styles.featureText}>Fast Delivery</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: '#F3E5F5' }]}>
                <RefreshCcw size={20} color="#7B1FA2" />
              </View>
              <Text style={styles.featureText}>Easy Return</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Info size={18} color={daisyTheme.colors.primary} />
              <Text style={styles.sectionTitle}>Product Information</Text>
            </View>
            <Text style={styles.description}>
              {product.description || `High-quality ${product.name} manufactured by ${product.manufacturer || product.brand}. This product is used for ${product.genericName?.toLowerCase()}. Please consult your doctor before use.`}
            </Text>
            
            {/* Extended Details */}
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Manufacturer</Text>
                <Text style={styles.detailValue}>{product.manufacturer || product.brand}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Category</Text>
                <Text style={styles.detailValue}>{product.category}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Stock Availability</Text>
                <Text style={[styles.detailValue, { color: product.stock > 0 ? '#2E7D32' : daisyTheme.colors.error }]}>
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={{ height: 120 }} />
        </MotiView>
      </ScrollView>

      {/* Footer / Action Bar */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <View style={styles.footerContent}>
          {isInCart ? (
            <View style={styles.qtyContainer}>
              <TouchableOpacity 
                style={styles.qtyBtn} 
                onPress={() => handleQuantityChange(isInCart.quantity - 1)}
              >
                <Minus size={20} color="#0C2D6B" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{isInCart.quantity}</Text>
              <TouchableOpacity 
                style={styles.qtyBtn} 
                onPress={() => handleQuantityChange(isInCart.quantity + 1)}
              >
                <Plus size={20} color="#0C2D6B" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={[styles.buyBtn, product.stock <= 0 && styles.disabledBtn]} 
              onPress={handleAddToCart}
              disabled={product.stock <= 0}
            >
              <ShoppingCart size={20} color="#FFFFFF" strokeWidth={2.5} />
              <Text style={styles.buyBtnText}>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.checkoutBtn}
            onPress={() => {
              if (!isInCart) {
                addToCart({ medicineId: product._id, quantity: 1 });
              }
              navigation.navigate('Cart');
            }}
          >
            <Text style={styles.checkoutBtnText}>Checkout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginBottom: 20 },
  backBtnLarge: { paddingHorizontal: 24, paddingVertical: 12, backgroundColor: daisyTheme.colors.primary, borderRadius: 12 },
  backBtnText: { color: '#FFFFFF', fontFamily: daisyTheme.fonts.bodyBold },

  header: { overflow: 'hidden' },
  headerGradient: { paddingHorizontal: 20, paddingBottom: 20 },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBtn: { 
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF', 
    alignItems: 'center', justifyContent: 'center', ...daisyTheme.shadow.card, shadowOpacity: 0.1 
  },
  headerRight: { flexDirection: 'row', gap: 12 },
  badge: { 
    position: 'absolute', top: 4, right: 4, width: 18, height: 18, 
    borderRadius: 9, backgroundColor: daisyTheme.colors.primary, 
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFFFFF' 
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontFamily: daisyTheme.fonts.bodyBold },

  imageContainer: { height: 350, backgroundColor: '#F8FAFC', position: 'relative' },
  heroImage: { width: width, height: 350 },
  pagination: { 
    position: 'absolute', bottom: 20, width: '100%', 
    flexDirection: 'row', justifyContent: 'center', gap: 6 
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1' },
  activeDot: { width: 18, backgroundColor: daisyTheme.colors.primary },

  infoCard: { 
    flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, 
    borderTopRightRadius: 32, marginTop: -30, padding: 24,
    ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.05, shadowRadius: 15 },
        android: { elevation: 20 }
    })
  },
  topInfo: { marginBottom: 24 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  brandName: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary, textTransform: 'uppercase', letterSpacing: 1 },
  productName: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 4 },
  genericName: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 2 },
  wishlistBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },

  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  ratingBadge: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, 
    backgroundColor: '#FFFBEB', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 
  },
  ratingText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#92400E' },
  reviewText: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#94A3B8' },
  rxBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  rxText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.error },

  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  mainPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  currency: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  priceValue: { fontSize: 32, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  discountBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginLeft: 8 },
  discountText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#059669' },
  mrpRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  mrpLabel: { fontSize: 13, color: '#94A3B8', fontFamily: daisyTheme.fonts.body },
  mrpValue: { fontSize: 14, color: '#94A3B8', textDecorationLine: 'line-through', fontFamily: daisyTheme.fonts.body },
  packInfo: { alignItems: 'flex-end' },
  packLabel: { fontSize: 11, color: '#94A3B8', fontFamily: daisyTheme.fonts.bodyBold, textTransform: 'uppercase' },
  packValue: { fontSize: 14, color: '#0C2D6B', fontFamily: daisyTheme.fonts.bodySemiBold, marginTop: 2 },

  featuresRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32, gap: 12 },
  featureItem: { flex: 1, alignItems: 'center', gap: 8 },
  featureIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  featureText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B', textAlign: 'center' },

  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  description: { fontSize: 14, color: '#64748B', lineHeight: 22, fontFamily: daisyTheme.fonts.body },

  detailsList: { marginTop: 16, gap: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailLabel: { fontSize: 13, color: '#94A3B8', fontFamily: daisyTheme.fonts.body },
  detailValue: { fontSize: 13, color: '#0C2D6B', fontFamily: daisyTheme.fonts.bodySemiBold },

  footer: { 
    position: 'absolute', bottom: 0, width: '100%', 
    backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 16,
    borderTopWidth: 1, borderTopColor: '#F1F5F9'
  },
  footerContent: { flexDirection: 'row', gap: 12 },
  qtyContainer: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9' 
  },
  qtyBtn: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 18, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B', width: 40, textAlign: 'center' },
  buyBtn: { 
    flex: 1, height: 56, backgroundColor: daisyTheme.colors.primary, 
    borderRadius: 16, flexDirection: 'row', alignItems: 'center', 
    justifyContent: 'center', gap: 10 
  },
  disabledBtn: { backgroundColor: '#CBD5E1' },
  buyBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold },
  checkoutBtn: { 
    flex: 1, height: 56, backgroundColor: '#0C2D6B', 
    borderRadius: 16, alignItems: 'center', justifyContent: 'center' 
  },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold },
});

export default ProductDetailsScreen;
