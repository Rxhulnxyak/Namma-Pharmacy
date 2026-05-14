import React, { useEffect, useState } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, Dimensions, SafeAreaView, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, Package, ShoppingBag, Download, FileText, CheckCircle2, ArrowRight, Share2 } from 'lucide-react-native';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import daisyTheme from '../../theme/daisyTheme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const CONFETTI_COLORS = [daisyTheme.colors.primary, '#FF9800', '#4CAF50', '#E91E63', '#9C27B0', '#00BCD4'];

const ConfettiPiece = ({ index }: { index: number }) => {
  const [active, setActive] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => setActive(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  if (!active) return null;

  return (
    <MotiView
      from={{ 
        translateY: -20, 
        translateX: Math.random() * screenWidth, 
        rotate: '0deg',
        opacity: 1 
      }}
      animate={{ 
        translateY: screenHeight + 50, 
        translateX: (Math.random() * screenWidth) + (Math.random() - 0.5) * 200,
        rotate: `${Math.random() * 720}deg`,
        opacity: 0
      }}
      transition={{ 
        type: 'timing', 
        duration: 2500 + Math.random() * 1500,
        delay: Math.random() * 1000
      }}
      style={[styles.confetti, {
        backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        width: 8 + Math.random() * 8,
        height: 8 + Math.random() * 8,
        borderRadius: Math.random() > 0.5 ? 10 : 0,
      }]}
    />
  );
};

const PaymentSuccessScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { order, invoiceUrl, paymentMethod } = route.params || {};
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const timer = setTimeout(() => setShowConfetti(true), 300);
    
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      handleTrackOrder();
    }
  }, [countdown]);

  const handleTrackOrder = () => {
    Haptics.selectionAsync();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main', params: { screen: 'Orders' } }],
    });
  };

  const handleDownloadInvoice = async () => {
    if (!invoiceUrl) {
      Alert.alert('Generating Invoice', 'Your invoice is being generated and will be sent to your email shortly.');
      return;
    }

    setDownloading(true);
    try {
      const filename = `Invoice_${order?.orderId || 'Order'}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;
      const downloadRes = await FileSystem.downloadAsync(invoiceUrl, fileUri);
      
      if (downloadRes.status === 200) {
        await Sharing.shareAsync(downloadRes.uri);
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not download invoice. A copy has been sent to your email.');
    } finally {
      setDownloading(false);
    }
  };

  const paymentLabel = paymentMethod === 'razorpay' ? 'Razorpay Secure' : paymentMethod === 'paypal' ? 'PayPal Checkout' : 'Cash on Delivery';
  const estimatedTime = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#F0FDF4', '#FFFFFF']} style={styles.bgGradient} />
      
      {showConfetti && Array.from({ length: 40 }).map((_, i) => <ConfettiPiece key={i} index={i} />)}

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 40, paddingTop: insets.top + 40 }}
      >
        <MotiView 
          from={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          style={styles.successIconWrapper}
        >
          <View style={styles.successCircle}>
            <CheckCircle2 size={60} color={daisyTheme.colors.success} strokeWidth={3} />
          </View>
        </MotiView>

        <MotiView 
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 400 }}
          style={styles.textCenter}
        >
          <Text style={styles.title}>Order Confirmed!</Text>
          <Text style={styles.subtitle}>Your medical supplies are being prepared for delivery</Text>
        </MotiView>

        {/* Order Info Card */}
        <MotiView 
          from={{ opacity: 0, translateY: 30 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 600 }}
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.orderLabel}>Order ID</Text>
              <Text style={styles.orderId}>#{order?.orderId || 'NP-2024-XXXX'}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Processing</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Amount Paid</Text>
            <Text style={styles.infoValue}>₹{order?.total?.toFixed(2) || '0.00'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment Method</Text>
            <Text style={styles.infoValue}>{paymentLabel}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Delivery Est.</Text>
            <Text style={styles.infoValue}>{estimatedTime}</Text>
          </View>

          <View style={styles.divider} />

          {/* Invoice Row */}
          <TouchableOpacity 
            style={styles.invoiceRow} 
            onPress={handleDownloadInvoice}
            disabled={downloading}
          >
            <View style={styles.invoiceIconBg}>
              <FileText size={18} color={daisyTheme.colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.invoiceTitle}>Digi-Invoice Generated</Text>
              <Text style={styles.invoiceSub}>Tap to download or share</Text>
            </View>
            {downloading ? (
              <ActivityIndicator size="small" color={daisyTheme.colors.primary} />
            ) : (
              <Download size={20} color={daisyTheme.colors.primary} />
            )}
          </TouchableOpacity>
        </MotiView>

        <MotiView 
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1000 }}
          style={styles.bottomSection}
        >
          <TouchableOpacity style={styles.primaryBtn} onPress={handleTrackOrder}>
            <LinearGradient colors={[daisyTheme.colors.primary, '#0C2D6B']} style={styles.btnGradient}>
              <Text style={styles.primaryBtnText}>Live Order Tracking</Text>
              <ArrowRight size={20} color="#FFF" strokeWidth={2.5} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Main', { screen: 'Shop' })}>
            <ShoppingBag size={18} color={daisyTheme.colors.primary} style={{ marginRight: 8 }} />
            <Text style={styles.secondaryBtnText}>Continue Shopping</Text>
          </TouchableOpacity>

          <View style={styles.redirectBox}>
            <Text style={styles.redirectText}>Redirecting to dashboard in {countdown}s</Text>
            <View style={styles.progressDots}>
              {[1, 2, 3, 4, 5].map(i => (
                <View key={i} style={[styles.dot, i <= countdown ? styles.dotActive : styles.dotInactive]} />
              ))}
            </View>
          </View>
        </MotiView>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  bgGradient: { ...StyleSheet.absoluteFillObject },
  confetti: { position: 'absolute', zIndex: 100 },
  
  successIconWrapper: { alignItems: 'center', marginBottom: 24 },
  successCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
    ...daisyTheme.shadow.card, shadowColor: daisyTheme.colors.success, shadowOpacity: 0.15,
  },
  
  textCenter: { alignItems: 'center', paddingHorizontal: 40, marginBottom: 32 },
  title: { fontSize: 28, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  subtitle: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 22 },
  
  card: {
    marginHorizontal: 24, backgroundColor: '#FFFFFF', borderRadius: 32,
    padding: 24, ...daisyTheme.shadow.card, shadowOpacity: 0.05,
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderLabel: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#94A3B8', textTransform: 'uppercase' },
  orderId: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 2 },
  statusBadge: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
  
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  infoLabel: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  infoValue: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  
  invoiceRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 16, borderRadius: 20 },
  invoiceIconBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  invoiceTitle: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B' },
  invoiceSub: { fontSize: 11, fontFamily: daisyTheme.fonts.body, color: '#94A3B8', marginTop: 1 },
  
  bottomSection: { paddingHorizontal: 24, marginTop: 32, gap: 12 },
  primaryBtn: { height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  btnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  primaryBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  
  secondaryBtn: { height: 56, borderRadius: 20, borderWidth: 1.5, borderColor: '#F1F5F9', backgroundColor: '#FFF', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  secondaryBtnText: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  
  redirectBox: { alignItems: 'center', marginTop: 16 },
  redirectText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8' },
  progressDots: { flexDirection: 'row', gap: 4, marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: daisyTheme.colors.primary },
  dotInactive: { backgroundColor: '#E2E8F0' },
});

export default PaymentSuccessScreen;
