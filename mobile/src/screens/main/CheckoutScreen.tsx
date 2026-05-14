import React, { useState } from 'react';
import {
  StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput,
  SafeAreaView, ActivityIndicator, Alert, Dimensions, Platform
} from 'react-native';
import { Image } from 'expo-image';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft, MapPin, Package, CreditCard, 
  CheckCircle2, ChevronRight, Clock, 
  ShieldCheck, Wallet, Truck, 
  Info, AlertTriangle, Plus
} from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { RootState } from '../../store';
import { clearCart } from '../../store/slices/cartSlice';
import { useCreateOrderMutation } from '../../store/api/ordersApi';
import { useCreateRazorpayOrderMutation, useCreatePayPalOrderMutation } from '../../store/api/paymentsApi';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');
const STEPS = ['Address', 'Items', 'Payment'];

const CheckoutScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { items, couponCode: coupon, couponDiscount } = useSelector((state: RootState) => state.cart);
  const user = useSelector((state: RootState) => state.auth.user);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const token = useSelector((state: RootState) => state.auth.token);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPayment, setSelectedPayment] = useState('cod');

  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation();
  const [createRazorpayOrder, { isLoading: isCreatingRzp }] = useCreateRazorpayOrderMutation();
  const [createPayPalOrder, { isLoading: isCreatingPaypal }] = useCreatePayPalOrderMutation();

  const [selectedAddress] = useState({
    name: user?.name || 'User',
    phone: user?.phone || '+91 9876543210',
    addressLine1: '123 Medical Lane, MG Road',
    addressLine2: 'Apartment 4B',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    lat: 12.9716,
    lng: 77.5946
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = subtotal >= 500 ? 0 : 49;
  const tax = subtotal * 0.18;
  const total = subtotal + deliveryFee + tax - couponDiscount;

  const handlePlaceOrder = async () => {
    if (!isAuthenticated || !token) {
      Alert.alert('Login Required', 'Please login to place an order', [
        { text: 'Login', onPress: () => navigation.navigate('Login') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    // -- Validate all IDs are real MongoDB ObjectIds --
    const invalidItems = items.filter(item => {
      const id = item.medicineId;
      return !id || id.length < 12 || !/^[a-f0-9]+$/i.test(id);
    });

    if (invalidItems.length > 0) {
      console.error('❌ [Checkout] Invalid medicineIds in cart:', invalidItems.map(i => i.medicineId));
      Alert.alert(
        'Cart Error',
        'Some items in your cart have invalid IDs. Please remove them and add again.',
        [{ text: 'Clear Cart', onPress: () => dispatch(clearCart()) }, { text: 'Cancel' }]
      );
      return;
    }

    console.log('🚀 [Checkout] Placing order...', {
      itemCount: items.length,
      paymentMethod: selectedPayment,
      total: total.toFixed(2),
      token: token ? 'PRESENT' : 'MISSING'
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      const payload = {
        items: items.map(i => ({ medicineId: i.medicineId, quantity: i.quantity })),
        deliveryAddress: `${selectedAddress.addressLine1}, ${selectedAddress.city}`,
        shippingAddress: selectedAddress,
        paymentMethod: selectedPayment,
        couponCode: coupon || undefined
      };

      console.log('📡 [Checkout] Calling createOrder with payload:', JSON.stringify(payload, null, 2));

      const orderRes = await createOrder(payload).unwrap();
      
      console.log('✅ [Checkout] Order successful:', orderRes.data?._id);

      const order = orderRes.data;

      if (selectedPayment === 'cod') {
        dispatch(clearCart());
        navigation.replace('PaymentSuccess', { order, paymentMethod: 'cod' });
      } else if (selectedPayment === 'razorpay') {
        try {
          console.log('💳 [Checkout] Initializing Razorpay...');
          const rzpResult = await createRazorpayOrder({ orderId: order._id }).unwrap();
          if (rzpResult.success) {
            const html = generateRazorpayHTML(rzpResult.data);
            navigation.navigate('PaymentWebView', {
              type: 'razorpay',
              htmlContent: html,
              orderId: order._id,
              razorpayOrderId: rzpResult.data.razorpayOrderId
            });
          }
        } catch (rzpErr: any) {
             console.error('❌ [Checkout] Razorpay error:', rzpErr);
             Alert.alert('Payment Error', rzpErr?.data?.message || rzpErr?.data?.error || 'Failed to initialize payment gateway.');
        }
      } else if (selectedPayment === 'paypal') {
          Alert.alert('Coming Soon', 'PayPal and International payments are coming soon. Please use Razorpay or COD for now.');
      }
    } catch (err: any) {
      console.error('❌ [Checkout] CreateOrder failed:', JSON.stringify(err, null, 2));
      
      let errorMsg = 'Failed to initiate order. Please try again.';
      let errorTitle = 'Checkout Error';

      if (err?.status === 'FETCH_ERROR') {
        errorTitle = 'Connection Error';
        errorMsg = `Could not reach the server. Please check your internet connection and ensure the server is running.`;
      } else if (err?.data?.message || err?.data?.error) {
        errorMsg = err.data.message || err.data.error;
      } else if (err?.message) {
        errorMsg = err.message;
      }

      Alert.alert(errorTitle, errorMsg);
    }
  };

  const generateRazorpayHTML = (data: any) => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        </head>
        <body style="background-color: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; font-family: sans-serif;">
          <div style="text-align: center;">
            <div style="border: 4px solid #f3f3f3; border-top: 4px solid ${daisyTheme.colors.primary}; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <p style="color: #666;">Opening Razorpay Secure Gateway...</p>
          </div>
          <script>
            var options = {
              "key": "${data.keyId}",
              "amount": "${data.amount}",
              "currency": "${data.currency}",
              "name": "Nexus Pharmacy",
              "description": "Medicine Order #${data.orderId}",
              "order_id": "${data.id}",
              "prefill": {
                "name": "${data.prefill.name}",
                "email": "${data.prefill.email}",
                "contact": "${data.prefill.contact}"
              },
              "theme": { "color": "${daisyTheme.colors.primary}" },
              "handler": function (response) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  success: true,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature
                }));
              },
              "modal": {
                "ondismiss": function() {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    success: false,
                    error: "Payment cancelled by user"
                  }));
                }
              }
            };
            var rzp = new Razorpay(options);
            window.onload = function() { rzp.open(); };
          </script>
          <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
        </body>
      </html>
    `;
  };

  const renderStepBar = () => (
    <View style={styles.stepBar}>
      {STEPS.map((step, idx) => (
        <React.Fragment key={step}>
          <View style={styles.stepItem}>
            <MotiView 
             animate={{ 
               backgroundColor: idx <= currentStep ? daisyTheme.colors.primary : '#E2E8F0',
               scale: idx === currentStep ? 1.1 : 1
             }}
             style={[styles.stepCircle, idx < currentStep && { backgroundColor: daisyTheme.colors.success }]}
            >
              {idx < currentStep ? (
                <CheckCircle2 size={14} color="#FFF" strokeWidth={3} />
              ) : (
                <Text style={styles.stepCircleText}>{idx + 1}</Text>
              )}
            </MotiView>
            <Text style={[styles.stepLabel, idx <= currentStep && { color: daisyTheme.colors.primary, fontFamily: daisyTheme.fonts.bodyBold }]}>
              {step}
            </Text>
          </View>
          {idx < STEPS.length - 1 && (
            <View style={[styles.stepLine, idx < currentStep && { backgroundColor: daisyTheme.colors.success }]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const renderAddressStep = () => (
    <MotiView from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }} style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Where should we deliver?</Text>
      <TouchableOpacity style={styles.addressCard} activeOpacity={0.9}>
        <View style={styles.addressIconBg}>
          <MapPin size={20} color={daisyTheme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.addressHeader}>
            <Text style={styles.addressType}>Home Address</Text>
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>Default</Text>
            </View>
          </View>
          <Text style={styles.addressName}>{selectedAddress.name}</Text>
          <Text style={styles.addressText}>{selectedAddress.addressLine1}, {selectedAddress.city}</Text>
          <Text style={styles.addressPhone}>Phone: {selectedAddress.phone}</Text>
        </View>
        <CheckCircle2 size={24} color={daisyTheme.colors.primary} strokeWidth={2.5} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.addAddressBtn}>
        <Plus size={18} color={daisyTheme.colors.primary} />
        <Text style={styles.addAddressText}>Add New Address</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryBtn} onPress={() => {
        Haptics.selectionAsync();
        setCurrentStep(1);
      }}>
        <Text style={styles.primaryBtnText}>Confirm Address</Text>
        <ChevronRight size={20} color="#FFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </MotiView>
  );

  const renderReviewStep = () => (
    <MotiView from={{ opacity: 0, translateX: 20 }} animate={{ opacity: 1, translateX: 0 }} style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Review Items ({items.length})</Text>
      <View style={styles.itemsCard}>
        {items.map((item, idx) => (
          <View key={item.medicineId} style={[styles.reviewItem, idx === items.length -1 && { borderBottomWidth: 0 }]}>
            <Image source={{ uri: item.image }} style={styles.itemThumb} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemQty}>Qty: {item.quantity} units</Text>
            </View>
            <Text style={styles.itemPrice}>₹{(item.price * item.quantity).toFixed(0)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Clock size={16} color={daisyTheme.colors.primary} />
        <Text style={styles.infoText}>Estimated delivery by tomorrow before 8:00 PM</Text>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => setCurrentStep(0)}>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={() => {
          Haptics.selectionAsync();
          setCurrentStep(2);
        }}>
          <Text style={styles.primaryBtnText}>Proceed to Payment</Text>
          <ChevronRight size={20} color="#FFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </MotiView>
  );

  const renderPaymentStep = () => (
    <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={styles.stepContent}>
      <Text style={styles.sectionTitle}>Choose Payment Method</Text>

      {/* Payment Options */}
      {[
        { id: 'razorpay', title: 'UPI / Cards / NetBanking', substate: 'Razorpay Secure', icon: CreditCard, color: '#3B82F6' },
        { id: 'paypal', title: 'PayPal / International', substate: 'Secure Global Payment', icon: Wallet, color: '#2563EB' },
        { id: 'cod', title: 'Cash on Delivery', substate: 'Pay on arrival (₹49 fee)', icon: Truck, color: '#10B981' },
      ].map((method) => (
        <TouchableOpacity
          key={method.id}
          style={[styles.paymentMethod, selectedPayment === method.id && styles.paymentMethodActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setSelectedPayment(method.id);
          }}
        >
          <View style={[styles.methodIconBg, { backgroundColor: method.color + '10' }]}>
            <method.icon size={20} color={method.color} strokeWidth={2.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.methodTitle}>{method.title}</Text>
            <Text style={styles.methodSub}>{method.substate}</Text>
          </View>
          {selectedPayment === method.id && (
            <CheckCircle2 size={24} color={daisyTheme.colors.primary} strokeWidth={2.5} />
          )}
        </TouchableOpacity>
      ))}

      {/* Order Summary Card */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Price Summary</Text>
        <View style={styles.summaryRow}><Text style={styles.sumLabel}>Subtotal</Text><Text style={styles.sumVal}>₹{subtotal.toFixed(2)}</Text></View>
        {couponDiscount > 0 && <View style={styles.summaryRow}><Text style={styles.sumLabel}>Coupon ({coupon})</Text><Text style={[styles.sumVal, { color: daisyTheme.colors.success }]}>-₹{couponDiscount.toFixed(2)}</Text></View>}
        <View style={styles.summaryRow}><Text style={styles.sumLabel}>Delivery Charge</Text><Text style={styles.sumVal}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}</Text></View>
        <View style={styles.summaryRow}><Text style={styles.sumLabel}>Tax & GST (18%)</Text><Text style={styles.sumVal}>₹{tax.toFixed(2)}</Text></View>
        <View style={styles.summaryDivider} />
        <View style={styles.totalRow}><Text style={styles.grandLabel}>Grand Total</Text><Text style={styles.grandValue}>₹{total.toFixed(2)}</Text></View>
      </View>

      <View style={styles.secureBadge}>
        <ShieldCheck size={16} color={daisyTheme.colors.success} />
        <Text style={styles.secureText}>100% Secure SSL Checkout</Text>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => setCurrentStep(1)}>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.placeBtn, (isCreating || isCreatingRzp || isCreatingPaypal) && { opacity: 0.7 }]}
          onPress={handlePlaceOrder}
          disabled={isCreating || isCreatingRzp || isCreatingPaypal}
        >
          <LinearGradient colors={[daisyTheme.colors.primary, '#0C2D6B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.placeBtnGradient}>
            {isCreating || isCreatingRzp || isCreatingPaypal ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.placeBtnText}>Place Order — ₹{total.toFixed(0)}</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </MotiView>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 44 }} />
      </View>

      {renderStepBar()}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {currentStep === 0 && renderAddressStep()}
        {currentStep === 1 && renderReviewStep()}
        {currentStep === 2 && renderPaymentStep()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },

  stepBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 20, paddingHorizontal: 24, backgroundColor: '#FFFFFF',
  },
  stepItem: { alignItems: 'center', gap: 6 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepCircleText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  stepLabel: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#E2E8F0', marginHorizontal: 12, marginTop: -20 },

  stepContent: { padding: 20 },
  sectionTitle: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginBottom: 20 },

  addressCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 24, padding: 20, borderWidth: 2, borderColor: daisyTheme.colors.primary,
    marginBottom: 16, ...daisyTheme.shadow.card, shadowOpacity: 0.05,
  },
  addressIconBg: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  addressHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  addressType: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B' },
  defaultBadge: { backgroundColor: '#F0FDF4', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  defaultText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, color: '#16A34A' },
  addressName: { fontSize: 15, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#334155' },
  addressText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 2 },
  addressPhone: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8', marginTop: 4 },
  
  addAddressBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: daisyTheme.colors.primary, borderStyle: 'dashed', gap: 8, marginBottom: 32
  },
  addAddressText: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  primaryBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    backgroundColor: daisyTheme.colors.primary, borderRadius: 20, padding: 18,
    ...daisyTheme.shadow.button,
  },
  primaryBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  secondaryBtn: {
    paddingHorizontal: 24, borderRadius: 20, borderWidth: 1.5, borderColor: '#E2E8F0',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF'
  },
  secondaryBtnText: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#475569' },

  itemsCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginBottom: 16, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  reviewItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  itemThumb: { width: 48, height: 48, borderRadius: 10, backgroundColor: '#F8FAFC' },
  itemName: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  itemQty: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },
  itemPrice: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14 },
  infoText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyMedium, color: '#1D4ED8', flex: 1 },

  paymentMethod: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 22, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: '#F1F5F9'
  },
  paymentMethodActive: { borderColor: daisyTheme.colors.primary, backgroundColor: '#F0F9FF' },
  methodIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  methodTitle: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B' },
  methodSub: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 2 },

  summaryCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, marginTop: 20, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  summaryTitle: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#1E293B', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  sumLabel: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  sumVal: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  summaryDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grandLabel: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#1E293B' },
  grandValue: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },

  secureBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 20 },
  secureText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyMedium, color: '#16A34A' },

  placeBtn: { flex: 1, height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  placeBtnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  placeBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
});

export default CheckoutScreen;
