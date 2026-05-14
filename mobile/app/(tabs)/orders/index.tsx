import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, FlatList, Pressable,
  StyleSheet, RefreshControl, Alert,
  ActivityIndicator, Dimensions, ScrollView,
  TouchableOpacity
} from 'react-native';
import { useNavigation, useFocusEffect } from 'expo-router';
import { useDispatch } from 'react-redux';
import { Image } from 'expo-image';
import { MotiView, AnimatePresence } from 'moti';
import {
  Package, ChevronRight, Clock,
  CheckCircle, XCircle, Truck,
  ShoppingBag, Filter, AlertTriangle,
  ReceiptText, Star
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { useGetMyOrdersQuery, useReorderMutation, useRateOrderMutation, ordersApi } from '../../../src/store/api/ordersApi';
import { initSocket } from '../../../src/services/socket';
import { useAppSelector } from '../../../src/store/hooks';
import daisyTheme from '../../../src/theme/daisyTheme';
import RatingBottomSheet from '../../../src/components/orders/RatingBottomSheet';
import { useReorderFlow } from '../../../src/components/orders/ReorderFlow';
import { InvoiceButton } from '../../../src/components/orders/InvoiceButton';

const { width } = Dimensions.get('window');

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const STATUS_CONFIG: Record<string, {
  color: string; bg: string; label: string; icon: any
}> = {
  placed: { color: '#F59E0B', bg: '#FEF3C7', label: 'Placed', icon: Clock },
  confirmed: { color: daisyTheme.colors.primary, bg: '#EFF6FF', label: 'Confirmed', icon: CheckCircle },
  packed: { color: '#8B5CF6', bg: '#F5F3FF', label: 'Packed', icon: Package },
  shipped: { color: '#06B6D4', bg: '#ECFEFF', label: 'Shipped', icon: Truck },
  out_for_delivery: { color: '#F97316', bg: '#FFF7ED', label: 'Out for Delivery', icon: Truck },
  delivered: { color: daisyTheme.colors.success, bg: '#ECFDF5', label: 'Delivered', icon: CheckCircle },
  cancelled: { color: daisyTheme.colors.error, bg: '#FEF2F2', label: 'Cancelled', icon: XCircle },
};

export default function OrdersScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { token } = useAppSelector((state) => state.auth);
  const [selectedTab, setSelectedTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useGetMyOrdersQuery({
    status: selectedTab,
    limit: 20,
  }, {
    // ✅ FIX: Refetch if data is older than 30 seconds when screen mounts or arg changes
    refetchOnMountOrArgChange: 30,
  });

  const [reorder, { isLoading: isReordering }] = useReorderMutation();
  const [rateOrder, { isLoading: isRating }] = useRateOrderMutation();
  const { handleReorder } = useReorderFlow();

  const orders = data?.data?.orders || [];

  // Bottom Sheet Ref
  const bottomSheetRef = React.useRef<BottomSheetModal>(null);

  // ✅ FIX: Invalidate orders cache every time screen comes into focus
  // This ensures the list is always fresh when navigating back from checkout
  useFocusEffect(
    useCallback(() => {
      dispatch(ordersApi.util.invalidateTags([{ type: 'Orders', id: 'LIST' }]));
    }, [dispatch])
  );

  useEffect(() => {
    if (!token) return;
    const socket = initSocket(token);
    socket?.on('order:statusUpdate', () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      refetch();
    });
    return () => { socket?.off('order:statusUpdate'); };
  }, [token]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleRatePress = (orderId: string) => {
    setActiveOrderId(orderId);
    bottomSheetRef.current?.present();
  };

  const submitRating = async (stars: number, review: string) => {
    if (!activeOrderId) return;
    try {
      await rateOrder({ id: activeOrderId, stars, review }).unwrap();
      Alert.alert('Success', 'Thank you for your rating!');
      bottomSheetRef.current?.dismiss();
      refetch();
    } catch (err: any) {
      Alert.alert('Error', err?.data?.message || 'Failed to submit rating');
    }
  };

  const renderOrderCard = ({ item: order, index }: any) => {
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.placed;
    const StatusIcon = statusConfig.icon;
    const isActive = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'].includes(order.status);
    const trackingId = order.trackingId || order.orderId;

    return (
      <MotiView
        from={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'timing', duration: 400, delay: index * 100 }}
      >
        <Pressable
          style={styles.orderCard}
          onPress={() => navigation.navigate(`/orders/${order._id}`)}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.orderId}>#{trackingId}</Text>
              <Text style={styles.orderDate}>
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
              <StatusIcon size={12} color={statusConfig.color} strokeWidth={2.5} />
              <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
            </View>
          </View>

          {/* Info Row */}
          <View style={styles.infoRow}>
            <View style={styles.itemPreview}>
              <Package size={20} color="#94A3B8" />
              <Text style={styles.itemCount}>{order.itemCount} Items</Text>
            </View>
            <Text style={styles.amount}>₹{order.total?.toFixed(2)}</Text>
          </View>

          {/* Progress / Estimated */}
          {isActive ? (
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Estimated Today, 6:00 PM</Text>
                <MotiView 
                  from={{ opacity: 0.3 }} 
                  animate={{ opacity: 1 }} 
                  transition={{ loop: true, duration: 1000 }} 
                  style={styles.liveDot} 
                />
              </View>
              <View style={styles.progressBar}>
                {['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'].map((s, i) => {
                  const steps = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'];
                  const currentIdx = steps.indexOf(order.status);
                  return (
                    <View 
                      key={s} 
                      style={[styles.progressStep, i <= currentIdx && { backgroundColor: daisyTheme.colors.primary }]} 
                    />
                  );
                })}
              </View>
            </View>
          ) : order.status === 'delivered' ? (
            <Text style={styles.deliveryNote}>Delivered on {new Date(order.updatedAt || order.createdAt).toLocaleDateString()}</Text>
          ) : null}

          {/* Actions */}
          <View style={styles.cardActions}>
            {isActive && (
              <TouchableOpacity style={styles.trackBtn} onPress={() => navigation.navigate(`/orders/${order._id}`)}>
                <Text style={styles.trackBtnText}>Track Order</Text>
              </TouchableOpacity>
            )}
            
            {order.canRate && (
              <TouchableOpacity style={styles.rateBtn} onPress={() => handleRatePress(order._id)}>
                <Star size={16} color={daisyTheme.colors.primary} />
                <Text style={styles.rateBtnText}>Rate</Text>
              </TouchableOpacity>
            )}

            {order.canReorder && (
              <TouchableOpacity style={styles.reorderBtn} onPress={() => handleReorder(reorder, order._id, navigation)}>
                <Text style={styles.reorderBtnText}>Reorder</Text>
              </TouchableOpacity>
            )}

            {/* ✅ FIX: Inline download instead of navigating to invoice screen */}
            <InvoiceButton order={order} variant="compact" />
          </View>
        </Pressable>
      </MotiView>
    );
  };

  return (
    <BottomSheetModalProvider>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Text style={styles.title}>My Orders</Text>
          <Text style={styles.subtitle}>{data?.data?.total || 0} orders placed so far</Text>
        </View>

        <View style={styles.tabsWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
            {STATUS_TABS.map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedTab(tab.key);
                }}
                style={[styles.tab, selectedTab === tab.key && styles.tabActive]}
              >
                <Text style={[styles.tabText, selectedTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.listContainer}>
          {isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
            </View>
          ) : orders.length === 0 ? (
            <View style={styles.emptyBox}>
              <ShoppingBag size={64} color="#E2E8F0" strokeWidth={1} />
              <Text style={styles.emptyTitle}>No orders found</Text>
              <Text style={styles.emptySub}>Looks like you haven't ordered anything in this category yet.</Text>
            </View>
          ) : (
            <FlatList
              data={orders}
              renderItem={renderOrderCard}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.listContent}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={daisyTheme.colors.primary} />}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        <BottomSheetModal
          ref={bottomSheetRef}
          index={0}
          snapPoints={[450]}
          backgroundStyle={{ borderRadius: 32 }}
        >
          <RatingBottomSheet
            orderId={activeOrderId || ''}
            isLoading={isRating}
            onClose={() => bottomSheetRef.current?.dismiss()}
            onSubmit={submitRating}
          />
        </BottomSheetModal>
      </View>
    </BottomSheetModalProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFFFFF' },
  title: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  subtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },
  
  tabsWrapper: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  tabsScroll: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
  tab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14, backgroundColor: '#F1F5F9' },
  tabActive: { backgroundColor: daisyTheme.colors.primary },
  tabText: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  tabTextActive: { color: '#FFFFFF' },

  listContainer: { flex: 1 },
  listContent: { padding: 20, gap: 16, paddingBottom: 100 },

  orderCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  orderId: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  orderDate: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  itemPreview: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemCount: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyMedium, color: '#64748B' },
  amount: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },

  progressSection: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16, marginBottom: 16 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressLabel: { fontSize: 11, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: daisyTheme.colors.success },
  progressBar: { flexDirection: 'row', gap: 4 },
  progressStep: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0' },
  deliveryNote: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: daisyTheme.colors.success, marginBottom: 16 },

  cardActions: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
  reorderBtn: { flex: 1, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  reorderBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  trackBtn: { flex: 1, height: 40, borderRadius: 12, backgroundColor: daisyTheme.colors.primary, justifyContent: 'center', alignItems: 'center' },
  trackBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFFFFF' },
  invoiceBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12 },
  invoiceBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  rateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRightWidth: 1, borderRightColor: '#F1F5F9' },
  rateBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 16 },
  emptySub: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', marginTop: 8 },
});
