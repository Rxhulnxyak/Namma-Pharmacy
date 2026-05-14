import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  FlatList, 
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import { Image } from 'expo-image';
import { 
  Trash2, 
  Minus, 
  Plus, 
  Tag, 
  ChevronRight, 
  Truck, 
  Info,
  ShoppingCart,
  ArrowRight,
  Clock,
  ShieldCheck,
  Gift
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView, AnimatePresence } from 'moti';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { 
  CartItem,
  selectCartItems, 
  selectCartSubtotal, 
  selectCartDiscount, 
  selectCouponDiscount, 
  selectDeliveryFee, 
  selectCartTax, 
  selectCartTotal,
  selectCartCount,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon
} from '../../store/slices/cartSlice';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

const CartScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const discount = useAppSelector(selectCartDiscount);
  const couponDiscount = useAppSelector(selectCouponDiscount);
  const deliveryFee = useAppSelector(selectDeliveryFee);
  const tax = useAppSelector(selectCartTax);
  const total = useAppSelector(selectCartTotal);
  const itemCount = useAppSelector(selectCartCount);

  const [couponCode, setCouponCode] = useState('');

  const handleClearCart = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive', 
          onPress: () => {
            dispatch(clearCart());
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      ]
    );
  };

  const handleApplyCoupon = () => {
    const coupons: any = {
      'NEXUS10': { type: 'percent', value: 10 },
      'PHARMA20': { type: 'percent', value: 20 },
      'FIRST50': { type: 'fixed', value: 50 },
    };

    const code = couponCode.toUpperCase();
    if (coupons[code]) {
      let discValue = 0;
      if (coupons[code].type === 'percent') {
        discValue = (subtotal * coupons[code].value) / 100;
      } else {
        discValue = coupons[code].value;
      }
      dispatch(applyCoupon({ code, discount: discValue }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Coupon Applied', `Code ${code} applied successfully!`);
      setCouponCode('');
    } else {
      Alert.alert('Invalid Coupon', 'Please enter a valid coupon code.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const renderItem = ({ item, index }: { item: CartItem, index: number }) => (
    <MotiView 
      key={item.medicineId}
      from={{ opacity: 0, translateX: 20 }}
      animate={{ opacity: 1, translateX: 0 }}
      transition={{ type: 'timing', duration: 400, delay: index * 100 }}
      style={styles.itemCard}
    >
      <View style={styles.itemInner}>
        <View style={styles.itemImageContainer}>
          <Image source={{ uri: item.image }} style={styles.itemImage} contentFit="contain" />
        </View>
        <View style={styles.itemInfo}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            <TouchableOpacity 
              style={styles.trashBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                dispatch(removeFromCart(item.medicineId));
              }}
            >
              <Trash2 size={16} color={daisyTheme.colors.error} />
            </TouchableOpacity>
          </View>
          <Text style={styles.itemGeneric}>{item.genericName}</Text>
          
          <View style={styles.itemFooter}>
            <View>
              <Text style={styles.itemPrice}>₹{item.price}</Text>
              {item.mrp > item.price && (
                <Text style={styles.itemMrp}>₹{item.mrp}</Text>
              )}
            </View>
            
            <View style={styles.qtySelector}>
              <TouchableOpacity 
                style={styles.qtyBtn} 
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  dispatch(updateQuantity({ medicineId: item.medicineId, quantity: item.quantity - 1 }));
                }}
              >
                <Minus size={14} color={daisyTheme.colors.primary} strokeWidth={3} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <TouchableOpacity 
                style={styles.qtyBtn} 
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  dispatch(updateQuantity({ medicineId: item.medicineId, quantity: item.quantity + 1 }));
                }}
              >
                <Plus size={14} color={daisyTheme.colors.primary} strokeWidth={3} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </MotiView>
  );

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MotiView
          from={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.emptyIconBg}
        >
          <ShoppingCart size={48} color={daisyTheme.colors.primary} />
        </MotiView>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySub}>Add medicines to your cart to get started with your health journey.</Text>
        <TouchableOpacity 
          style={styles.browseBtn}
          onPress={() => navigation.navigate('Main', { screen: 'Shop' })}
        >
          <Text style={styles.browseBtnText}>Start Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const freeDeliveryThreshold = 500;
  const progress = Math.min(subtotal / freeDeliveryThreshold, 1);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={{ marginTop: insets.top + 10 }}>
          <Text style={styles.headerTitle}>My Cart</Text>
          <Text style={styles.headerSubtitle}>{itemCount} items ready for checkout</Text>
        </View>
        <TouchableOpacity 
          style={[styles.clearHeaderBtn, { marginTop: insets.top + 10 }]} 
          onPress={handleClearCart}
        >
          <Trash2 size={20} color={daisyTheme.colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}
      >
        <View style={styles.itemsList}>
          {items.map((item, idx) => (
            <React.Fragment key={item.medicineId || `cart-item-${idx}`}>
              {renderItem({ item, index: idx })}
            </React.Fragment>
          ))}
        </View>

        {/* FREE DELIVERY TRACKER */}
        <MotiView 
          from={{ opacity: 0, translateY: 20 }} 
          animate={{ opacity: 1, translateY: 0 }} 
          style={styles.deliveryCard}
        >
          <View style={styles.deliveryInfo}>
            <View style={styles.iconCircle}>
              <Truck size={20} color={daisyTheme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>
                {subtotal >= freeDeliveryThreshold ? 'Free Delivery Applied!' : 'Free Delivery Tracker'}
              </Text>
              <Text style={styles.deliverySub}>
                {subtotal >= freeDeliveryThreshold 
                  ? 'Your order qualifies for free standard delivery' 
                  : `Add ₹${freeDeliveryThreshold - subtotal} more for FREE delivery`}
              </Text>
            </View>
          </View>
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBarBg}>
              <MotiView 
                from={{ width: 0 }}
                animate={{ width: `${progress * 100}%` }}
                style={[styles.progressBarFill, { backgroundColor: progress === 1 ? daisyTheme.colors.success : daisyTheme.colors.primary }]} 
              />
            </View>
          </View>
        </MotiView>

        {/* COUPON SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Coupons & Offers</Text>
          <View style={styles.couponCard}>
            <View style={styles.couponInputInner}>
              <Tag size={18} color={daisyTheme.colors.primary} style={{ marginRight: 10 }} />
              <TextInput 
                placeholder="PROMOCODE" 
                placeholderTextColor="#94A3B8"
                style={styles.couponInput}
                value={couponCode}
                onChangeText={setCouponCode}
                autoCapitalize="characters"
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.applyBtnText}>APPLY</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickCoupons}>
              {['NEXUS10', 'PHARMA20', 'FIRST50'].map(code => (
                <TouchableOpacity key={code} style={styles.couponChip} onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCouponCode(code);
                }}>
                  <Text style={styles.couponChipText}>{code}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* SUMMARY SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Order Summary</Text>
          <View style={styles.priceCard}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLab}>Subtotal</Text>
              <Text style={styles.priceVal}>₹{subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLab}>Savings</Text>
              <Text style={[styles.priceVal, { color: daisyTheme.colors.success }]}>-₹{discount.toFixed(2)}</Text>
            </View>
            {couponDiscount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLab}>Coupon Discount</Text>
                <Text style={[styles.priceVal, { color: daisyTheme.colors.success }]}>-₹{couponDiscount.toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.priceRow}>
              <Text style={styles.priceLab}>Delivery Fee</Text>
              <Text style={styles.priceVal}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLab}>GST & Tax</Text>
              <Text style={styles.priceVal}>₹{tax.toFixed(2)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLab}>Grand Total</Text>
              <Text style={styles.totalVal}>₹{total.toFixed(2)}</Text>
            </View>
            {(discount + couponDiscount) > 0 && (
              <View style={styles.savingsBanner}>
                <Gift size={14} color={daisyTheme.colors.success} />
                <Text style={styles.savingsText}>You're saving ₹{(discount + couponDiscount).toFixed(2)} on this order</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.footerInfo}>
          <Text style={styles.footerLabel}>Total Amount</Text>
          <Text style={styles.footerValue}>₹{total.toFixed(2)}</Text>
        </View>
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => {
            Haptics.selectionAsync();
            navigation.navigate('Checkout');
          }}
          style={styles.checkoutBtnWrapper}
        >
          <LinearGradient
            colors={[daisyTheme.colors.primary, '#0C2D6B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.checkoutBtn}
          >
            <Text style={styles.checkoutBtnText}>Checkout</Text>
            <ArrowRight size={20} color="white" strokeWidth={2.5} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitle: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  headerSubtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 2 },
  clearHeaderBtn: { padding: 8, backgroundColor: '#FEF2F2', borderRadius: 12 },

  scrollContent: { paddingHorizontal: 20, paddingTop: 20 },
  itemsList: { gap: 16, marginBottom: 24, marginTop: 16 },
  
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05,
  },
  itemInner: { flexDirection: 'row', gap: 16 },
  itemImageContainer: {
    width: 84,
    height: 84,
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  itemImage: { width: '80%', height: '80%' },
  itemInfo: { flex: 1 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  itemName: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', flex: 1 },
  trashBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  itemGeneric: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },
  
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
  itemPrice: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },
  itemMrp: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#CBD5E1', textDecorationLine: 'line-through' },
  
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  qtyBtn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 8 },
  qtyText: { paddingHorizontal: 12, fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  deliveryCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, marginBottom: 28, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  deliveryInfo: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  iconCircle: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  deliveryTitle: { fontSize: 15, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  deliverySub: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 2 },
  progressBarWrapper: { gap: 8 },
  progressBarBg: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },

  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B', marginBottom: 12, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  
  couponCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  couponInputInner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 16, paddingLeft: 16, paddingRight: 6, height: 54, borderWidth: 1, borderColor: '#F1F5F9' },
  couponInput: { flex: 1, height: '100%', fontFamily: daisyTheme.fonts.bodySemiBold, fontSize: 14, color: '#0C2D6B' },
  applyBtn: { backgroundColor: daisyTheme.colors.primary, paddingHorizontal: 20, height: 42, borderRadius: 12, justifyContent: 'center' },
  applyBtnText: { color: '#FFFFFF', fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold },
  quickCoupons: { flexDirection: 'row', marginTop: 16, gap: 10 },
  couponChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#F1F5F9' },
  couponChipText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  priceCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  priceLab: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  priceVal: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#0C2D6B' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 16 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  totalLab: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  totalVal: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },
  savingsBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F0FDF4', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#DCFCE7' },
  savingsText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodySemiBold, color: daisyTheme.colors.success },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', paddingHorizontal: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', gap: 20 },
  footerInfo: { flex: 1 },
  footerLabel: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#94A3B8', textTransform: 'uppercase' },
  footerValue: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  checkoutBtnWrapper: { flex: 1.5 },
  checkoutBtn: { height: 56, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...daisyTheme.shadow.button },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, backgroundColor: '#FFFFFF' },
  emptyIconBg: { width: 100, height: 100, borderRadius: 40, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  emptySub: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', marginTop: 12, lineHeight: 22 },
  browseBtn: { marginTop: 32, backgroundColor: daisyTheme.colors.primary, paddingHorizontal: 40, paddingVertical: 16, borderRadius: 20, ...daisyTheme.shadow.button },
  browseBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold },
});

export default React.memo(CartScreen);
