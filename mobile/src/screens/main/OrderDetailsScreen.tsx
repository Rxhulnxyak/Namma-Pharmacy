import React, { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Linking, Alert,
  ActivityIndicator, Dimensions, Pressable
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  MapPin, Phone, MessageSquare, AlertCircle,
  ArrowLeft, Copy, ChevronRight, FileText,
  Clock, Star, Package, Truck, CheckCircle2,
  Trash2, RefreshCw, XCircle
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';

import { useGetOrderByIdQuery, useCancelOrderMutation, useReorderMutation } from '../../store/api/ordersApi';
import { initSocket } from '../../services/socket';
import { useAppSelector } from '../../store/hooks';
import daisyTheme from '../../theme/daisyTheme';
import { useReorderFlow } from '../../components/orders/ReorderFlow';
import { InvoiceButton } from '../../components/orders/InvoiceButton';

const { width } = Dimensions.get('window');

const STATUS_STEPS = [
  { key: 'placed', label: 'Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'packed', label: 'Packed', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function OrderDetailsScreen() {
  const route = useRoute<any>();
  const id = route.params?.id;
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { token } = useAppSelector(state => state.auth);

  const { data: orderData, isLoading, isError, refetch } = useGetOrderByIdQuery(id as string, { skip: !id });
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [reorder, { isLoading: isReordering }] = useReorderMutation();
  const { handleReorder } = useReorderFlow();

  const order = orderData?.data;

  useEffect(() => {
    if (!id || !token) return;
    const socket = initSocket(token);
    socket?.on('order:statusUpdate', (data: any) => {
      if (data.orderId === id) {
        refetch();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    });
    return () => { socket?.off('order:statusUpdate'); };
  }, [id, token]);

  const handleCancelRequest = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No, Keep it', style: 'cancel' },
        { 
          text: 'Yes, Cancel', 
          style: 'destructive', 
          onPress: async () => {
            try {
              await cancelOrder({ id: id as string, reason: 'Cancelled by user' }).unwrap();
              Alert.alert('Success', 'Order cancelled successfully');
              refetch();
            } catch (err: any) {
              Alert.alert('Error', err?.data?.message || 'Failed to cancel order');
            }
          } 
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
      </View>
    );
  }

  if (isError || !order) {
    return (
      <View style={styles.center}>
        <AlertCircle size={48} color={daisyTheme.colors.error} />
        <Text style={styles.errorTitle}>Order Not Found</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentStatusIdx = STATUS_STEPS.findIndex(s => s.key === order.status);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[daisyTheme.colors.primary, '#0C2D6B']} style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>ORDER ID</Text>
              <Text style={styles.summaryValue}>#{order.trackingId || order.orderId?.slice(-8).toUpperCase()}</Text>
            </View>
            <View style={styles.vDivider} />
            <View>
              <Text style={styles.summaryLabel}>PLACED ON</Text>
              <Text style={styles.summaryValue}>
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        {/* Status Timeline */}
        <MotiView from={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={styles.card}>
          <Text style={styles.cardTitle}>Status Timeline</Text>
          {order.status === 'cancelled' ? (
            <View style={styles.cancelledBox}>
              <XCircle size={24} color={daisyTheme.colors.error} />
              <View>
                <Text style={styles.cancelledTitle}>Order Cancelled</Text>
                <Text style={styles.cancelledSub}>{order.cancellationReason || 'Reason not specified'}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.timeline}>
              {STATUS_STEPS.map((step, index) => {
                const timelineEvent = (order.statusTimeline || []).find((e: any) => e.status === step.key);
                const isCompleted = !!timelineEvent || index <= currentStatusIdx; // Fallback for legacy orders
                const isCurrent = step.key === order.status;
                const StepIcon = step.icon;

                return (
                  <View key={step.key} style={styles.timelineStep}>
                    <View style={styles.stepIndicator}>
                      <View style={[
                        styles.stepDot,
                        isCompleted && { backgroundColor: daisyTheme.colors.primary, borderColor: daisyTheme.colors.primary },
                        isCurrent && styles.pulseDot
                      ]}>
                        {isCompleted && <CheckCircle2 size={10} color="#FFFFFF" />}
                      </View>
                      {index < STATUS_STEPS.length - 1 && (
                        <View style={[styles.stepLine, isCompleted && { backgroundColor: daisyTheme.colors.primary }]} />
                      )}
                    </View>
                    <View style={styles.stepContent}>
                      <Text style={[
                        styles.stepLabel,
                        isCompleted && { color: '#0C2D6B', fontFamily: daisyTheme.fonts.bodyBold },
                        isCurrent && { color: daisyTheme.colors.primary }
                      ]}>
                        {step.label}
                      </Text>
                      {timelineEvent?.timestamp && (
                        <Text style={styles.stepTime}>
                          Updated {new Date(timelineEvent.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </MotiView>

        {/* Delivery Details */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MapPin size={18} color={daisyTheme.colors.primary} />
            <Text style={styles.cardTitleSmall}>Delivery Address</Text>
          </View>
          <Text style={styles.addressName}>{order.shippingAddress?.name}</Text>
          <Text style={styles.addressText}>
            {order.shippingAddress?.addressLine1}, {order.shippingAddress?.city}{'\n'}
            {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
          </Text>
          <View style={styles.phoneBox}>
            <Phone size={14} color="#64748B" />
            <Text style={styles.phoneText}>+91 {order.shippingAddress?.phone}</Text>
          </View>
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Items</Text>
          {(order.items || []).map((item: any) => (
            <View key={item._id} style={styles.itemRow}>
              <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.itemImage} contentFit="contain" />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemBrand}>{item.brand}</Text>
                <View style={styles.itemPriceRow}>
                  <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
                  <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Bill Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bill Summary</Text>
          <View style={styles.billBox}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total</Text>
              <Text style={styles.billValue}>₹{order.subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery Fee</Text>
              <Text style={[styles.billValue, { color: daisyTheme.colors.success }]}>
                {order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}
              </Text>
            </View>
            <View style={styles.hDivider} />
            <View style={styles.billRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>₹{order.total}</Text>
            </View>
          </View>
          <View style={styles.paymentMethod}>
            <Text style={styles.methodInfo}>Paid via {order.paymentMethod?.toUpperCase()}</Text>
            <View style={[styles.statusBadge, { backgroundColor: order.paymentStatus === 'paid' ? '#ECFDF5' : '#FEF3C7' }]}>
              <Text style={[styles.statusText, { color: order.paymentStatus === 'paid' ? daisyTheme.colors.success : '#D97706' }]}>
                {order.paymentStatus?.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {order && (
          <View style={{ marginBottom: 16 }}>
            <InvoiceButton order={order} variant="full" />
          </View>
        )}
        
        {/* Quick Actions Grid */}
        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={styles.actionCard} 
            onPress={() => Linking.openURL(`https://wa.me/91${order.pharmacyContact?.whatsapp || '9876543210'}`)}
          >
            <MessageSquare size={20} color="#16A34A" />
            <Text style={styles.actionText}>WhatsApp</Text>
          </TouchableOpacity>
          {order.canReorder && (
            <TouchableOpacity style={styles.actionCard} onPress={() => handleReorder(reorder, order._id, navigation)}>
              <RefreshCw size={20} color="#8B5CF6" />
              <Text style={styles.actionText}>Reorder</Text>
            </TouchableOpacity>
          )}
          {order.canCancel && (
            <TouchableOpacity style={styles.actionCard} onPress={handleCancelRequest}>
              <Trash2 size={20} color={daisyTheme.colors.error} />
              <Text style={styles.actionText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { borderBottomLeftRadius: 32, borderBottomRightRadius: 32, paddingBottom: 24 },
  navBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 20 },
  backBtn: { padding: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)' },
  headerTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#FFFFFF' },

  summaryCard: { marginHorizontal: 20, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: 16 },
  summaryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  summaryLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', fontFamily: daisyTheme.fonts.bodyBold, marginBottom: 4 },
  summaryValue: { fontSize: 15, color: '#FFFFFF', fontFamily: daisyTheme.fonts.heading },
  vDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },

  content: { padding: 20, gap: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  cardTitle: { fontSize: 17, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginBottom: 20 },
  cardTitleSmall: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  timeline: { paddingLeft: 8 },
  timelineStep: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
  stepIndicator: { alignItems: 'center', width: 24, marginRight: 16 },
  stepDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#CBD5E1', backgroundColor: '#FFFFFF', zIndex: 1 },
  stepLine: { position: 'absolute', top: 14, bottom: -20, width: 2, backgroundColor: '#E2E8F0' },
  stepContent: { flex: 1, marginTop: -2 },
  stepLabel: { fontSize: 14, color: '#94A3B8', fontFamily: daisyTheme.fonts.bodyMedium },
  stepTime: { fontSize: 11, color: '#64748B', fontFamily: daisyTheme.fonts.body, marginTop: 4 },

  cancelledBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FEF2F2', padding: 16, borderRadius: 16 },
  cancelledTitle: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.error },
  cancelledSub: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#991B1B' },

  addressName: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B', marginBottom: 4 },
  addressText: { fontSize: 14, color: '#64748B', lineHeight: 20, fontFamily: daisyTheme.fonts.body },
  phoneBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  phoneText: { fontSize: 14, color: '#64748B', fontFamily: daisyTheme.fonts.bodySemiBold },

  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  itemImage: { width: 54, height: 54, borderRadius: 12, backgroundColor: '#F8FAFC' },
  itemInfo: { flex: 1, marginLeft: 16 },
  itemName: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  itemBrand: { fontSize: 12, color: '#64748B', fontFamily: daisyTheme.fonts.body },
  itemPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  itemQty: { fontSize: 13, color: '#94A3B8', fontFamily: daisyTheme.fonts.bodyMedium },
  itemPrice: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  billBox: { gap: 10 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  billLabel: { fontSize: 14, color: '#64748B', fontFamily: daisyTheme.fonts.body },
  billValue: { fontSize: 14, color: '#0C2D6B', fontFamily: daisyTheme.fonts.bodySemiBold },
  hDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 6 },
  totalLabel: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  totalValue: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },

  paymentMethod: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  methodInfo: { fontSize: 12, color: '#64748B', fontFamily: daisyTheme.fonts.bodyBold },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold },

  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: (width - 52) / 3, paddingVertical: 16, backgroundColor: '#FFFFFF', borderRadius: 20, alignItems: 'center', gap: 8, ...daisyTheme.shadow.card },
  actionText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 16 },
  retryBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: daisyTheme.colors.primary, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontFamily: daisyTheme.fonts.bodyBold },
  pulseDot: { backgroundColor: daisyTheme.colors.primary, shadowColor: daisyTheme.colors.primary, shadowOpacity: 0.5, shadowRadius: 4, elevation: 5 },
});
