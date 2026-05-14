import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, Pressable,
  StyleSheet, RefreshControl, Alert,
  ActivityIndicator, Dimensions, ScrollView,
  TouchableOpacity
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { MotiView, AnimatePresence } from 'moti';
import {
  Package, ChevronRight, Clock,
  CheckCircle, XCircle, Truck,
  ShoppingBag, AlertTriangle,
  ReceiptText, Star, FileDown
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useGetMyOrdersQuery, useReorderMutation, useRateOrderMutation } from '../../store/api/ordersApi';
import { initSocket } from '../../services/socket';
import { useAppSelector } from '../../store/hooks';
import daisyTheme from '../../theme/daisyTheme';
import RatingBottomSheet from '../../components/orders/RatingBottomSheet';
import { useReorderFlow } from '../../components/orders/ReorderFlow';
import { useInvoice } from '../../hooks/useInvoice';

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

const OrdersScreen = React.memo(() => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { token, user, sessionSeed } = useAppSelector((state) => state.auth);
  const [selectedTab, setSelectedTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [showRatingSheet, setShowRatingSheet] = useState(false);

  const { data, isLoading, isError, refetch } = useGetMyOrdersQuery(
    { status: selectedTab, limit: 20, userId: user?._id, sessionSeed: sessionSeed || undefined },
    {
      // Refetch every 30 seconds automatically while screen is visible
      pollingInterval: 30000,
      // ✅ FIX 6: Only refetch if data is older than 30s
      refetchOnMountOrArgChange: 30,
    }
  );

  const [reorder, { isLoading: isReordering }] = useReorderMutation();
  const [rateOrder, { isLoading: isRating }] = useRateOrderMutation();
  const { handleReorder } = useReorderFlow();
  const { isGenerating, generateInvoiceSmart } = useInvoice();

  const orders = data?.data?.orders || [];

  // ── Auto-refresh optimization ──
  // Removed aggressive refetch on focus to prevent flickers; 
  // relying on pollingInterval and refetchOnMountOrArgChange instead.

  // ── Real-time socket updates ──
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

  const handleTabPress = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTab(key);
  };

  const handleRatePress = (orderId: string) => {
    setActiveOrderId(orderId);
    setShowRatingSheet(true);
  };

  const submitRating = async (stars: number, review: string) => {
    if (!activeOrderId) return;
    try {
      await rateOrder({ id: activeOrderId, stars, review }).unwrap();
      Alert.alert('Success', 'Thank you for your rating!');
      setShowRatingSheet(false);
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
      <View style={styles.orderCardWrapper}>
        <Pressable
          style={styles.orderCard}
          onPress={() => {
            Haptics.selectionAsync();
            navigation.navigate('OrderDetails', { id: order._id });
          }}
        >
          {/* Header */}
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.orderId}>#{trackingId}</Text>
              <Text style={styles.orderDate}>
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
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
              <Text style={styles.itemCount}>{order.itemCount} item{order.itemCount !== 1 ? 's' : ''}</Text>
            </View>
            <Text style={styles.amount}>₹{order.total?.toFixed(2)}</Text>
          </View>

          {/* Progress / Estimated */}
          {isActive ? (
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Estimated delivery by 6:00 PM</Text>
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
            <Text style={styles.deliveryNote}>
              ✓ Delivered on {new Date(order.updatedAt || order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </Text>
          ) : null}

          {/* ── Invoice Download Banner (shown for delivered orders) ── */}
          {order.status === 'delivered' && (
            <TouchableOpacity
              style={styles.invoiceBanner}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                generateInvoiceSmart(order, 'auto');
              }}
              disabled={isGenerating}
            >
              <View style={styles.invoiceBannerLeft}>
                <View style={styles.invoiceIconBox}>
                  {isGenerating
                    ? <ActivityIndicator size="small" color="#15803D" />
                    : <FileDown size={18} color="#15803D" />
                  }
                </View>
                <View>
                  <Text style={styles.invoiceBannerTitle}>
                    {isGenerating ? 'Generating PDF…' : 'Download Invoice'}
                  </Text>
                  <Text style={styles.invoiceBannerSub}>
                    {isGenerating ? 'Please wait' : 'Tap to save as PDF'}
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color="#15803D" />
            </TouchableOpacity>
          )}

          {/* Actions Row */}
          <View style={styles.cardActions}>
            {isActive && (
              <TouchableOpacity
                style={styles.trackBtn}
                onPress={() => navigation.navigate('OrderDetails', { id: order._id })}
              >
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
              <TouchableOpacity
                style={styles.reorderBtn}
                onPress={() => handleReorder(reorder, order._id, navigation)}
              >
                <Text style={styles.reorderBtnText}>Reorder</Text>
              </TouchableOpacity>
            )}

            {/* Compact invoice icon for non-delivered orders */}
            {order.status !== 'delivered' && (
              <TouchableOpacity
                style={styles.invoiceIconBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  generateInvoiceSmart(order, 'auto');
                }}
                disabled={isGenerating}
              >
                {isGenerating
                  ? <ActivityIndicator size="small" color="#64748B" />
                  : <ReceiptText size={18} color="#64748B" />
                }
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.title}>My Orders</Text>
        <Text style={styles.subtitle}>{data?.data?.total || 0} orders placed</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {STATUS_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => handleTabPress(tab.key)}
              style={[
                styles.tab,
                selectedTab === tab.key && styles.tabActive,
              ]}
            >
              <Text style={[
                styles.tabText,
                selectedTab === tab.key && styles.tabTextActive,
              ]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      <View style={styles.listContainer}>
        {isLoading && !data ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
            <Text style={styles.loadingText}>Loading orders...</Text>
          </View>
        ) : isError ? (
          <View style={styles.emptyBox}>
            <AlertTriangle size={48} color={daisyTheme.colors.error} />
            <Text style={styles.emptyTitle}>Could not load orders</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
              <Text style={styles.retryBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyBox}>
            <ShoppingBag size={56} color="#E2E8F0" strokeWidth={1.5} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptySubtitle}>Your placed orders will appear here</Text>
            <TouchableOpacity
              style={styles.shopBtn}
              onPress={() => navigation.navigate('Main', { screen: 'Shop' })}
            >
              <Text style={styles.shopBtnText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlashList
            data={orders}
            renderItem={renderOrderCard}
            keyExtractor={(item: any) => item._id}
            contentContainerStyle={{ ...styles.listContent, paddingBottom: 130 }}
            ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
            estimatedItemSize={150}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={daisyTheme.colors.primary}
                colors={[daisyTheme.colors.primary]}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <AnimatePresence>
        {showRatingSheet && (
          <View style={styles.sheetOverlay}>
            <Pressable style={styles.sheetDismiss} onPress={() => setShowRatingSheet(false)} />
            <MotiView
              from={{ translateY: 500 }}
              animate={{ translateY: 0 }}
              exit={{ translateY: 500 }}
              transition={{ type: 'spring', damping: 20 }}
              style={[styles.sheetContent, { paddingBottom: insets.bottom + 20 }]}
            >
              <RatingBottomSheet
                orderId={activeOrderId || ''}
                isLoading={isRating}
                onClose={() => setShowRatingSheet(false)}
                onSubmit={submitRating}
              />
            </MotiView>
          </View>
        )}
      </AnimatePresence>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFFFFF' },
  title: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  subtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },

  tabsWrapper: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  tabsScroll: { paddingHorizontal: 20, paddingBottom: 16, gap: 10 },
  tab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14, backgroundColor: '#F1F5F9' },
  tabActive: { backgroundColor: daisyTheme.colors.primary },
  tabText: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  tabTextActive: { color: '#FFFFFF' },

  orderCardWrapper: { flex: 1 },
  listContainer: { flex: 1 },
  listContent: { padding: 20, paddingBottom: 100 },
  loadingText: { marginTop: 12, fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#94A3B8' },

  // Order Card
  orderCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20,
    ...daisyTheme.shadow.card, shadowOpacity: 0.06,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  orderId: { fontSize: 15, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  orderDate: { fontSize: 11, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  itemPreview: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemCount: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyMedium, color: '#64748B' },
  amount: { fontSize: 20, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },

  progressSection: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16, marginBottom: 14 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressLabel: { fontSize: 11, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: daisyTheme.colors.success },
  progressBar: { flexDirection: 'row', gap: 4 },
  progressStep: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0' },
  deliveryNote: { fontSize: 12, fontFamily: daisyTheme.fonts.bodySemiBold, color: daisyTheme.colors.success, marginBottom: 14 },

  // ── Invoice Banner (delivered orders) ──────────────────────────────
  invoiceBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#F0FDF4', borderRadius: 14,
    borderWidth: 0.5, borderColor: '#BBF7D0',
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 14,
  },
  invoiceBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  invoiceIconBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#DCFCE7',
    alignItems: 'center', justifyContent: 'center',
  },
  invoiceBannerTitle: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#15803D' },
  invoiceBannerSub: { fontSize: 11, color: '#5B7FA6', marginTop: 1 },

  // Actions Row
  cardActions: {
    flexDirection: 'row', gap: 10,
    borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 14,
    alignItems: 'center',
  },
  reorderBtn: { flex: 1, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  reorderBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  trackBtn: { flex: 1, height: 40, borderRadius: 12, backgroundColor: daisyTheme.colors.primary, justifyContent: 'center', alignItems: 'center' },
  trackBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFFFFF' },
  rateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 40, borderRadius: 12, backgroundColor: '#FEF3C7' },
  rateBtnText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#D97706' },
  invoiceIconBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0',
    alignItems: 'center', justifyContent: 'center',
  },

  // Empty/Error
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 20 },
  emptySubtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 6 },
  shopBtn: { marginTop: 28, backgroundColor: daisyTheme.colors.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 18 },
  shopBtnText: { color: '#FFFFFF', fontFamily: daisyTheme.fonts.bodyBold, fontSize: 15 },
  retryBtn: { marginTop: 24, borderWidth: 1.5, borderColor: daisyTheme.colors.error, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 16 },
  retryBtnText: { color: daisyTheme.colors.error, fontFamily: daisyTheme.fonts.bodyBold },

  // Rating Sheet
  sheetOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', zIndex: 1000 },
  sheetDismiss: { flex: 1 },
  sheetContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
});

export default React.memo(OrdersScreen);
