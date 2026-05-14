import React, { useState } from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, ActivityIndicator, Dimensions, Platform, StatusBar
} from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, RefreshCw, XCircle, ShieldCheck, Lock, Globe } from 'lucide-react-native';
import { MotiView, MotiText } from 'moti';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { useVerifyRazorpayPaymentMutation, useCapturePayPalPaymentMutation } from '../../store/api/paymentsApi';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

const PaymentWebViewScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const { type, url, htmlContent, orderId, razorpayOrderId, paypalOrderId } = route.params;

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState(false);

  const [verifyRazorpay] = useVerifyRazorpayPaymentMutation();
  const [capturePayPal] = useCapturePayPalPaymentMutation();

  const handleMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.success) {
        setVerifying(true);
        if (type === 'razorpay') {
          const res = await verifyRazorpay({
            razorpayOrderId: data.razorpay_order_id,
            razorpayPaymentId: data.razorpay_payment_id,
            razorpaySignature: data.razorpay_signature,
            orderId
          }).unwrap();
          
          if (res.success) {
            navigation.replace('PaymentSuccess', { order: res.data, invoiceUrl: res.data.invoice?.pdfUrl, paymentMethod: 'razorpay' });
          }
        }
      } else if (data.error) {
        navigation.replace('PaymentFailed', { error: data.message || 'Payment failed', orderId });
      }
    } catch (e) {
      console.error('WebView message error:', e);
    }
  };

  const onNavigationStateChange = async (navState: WebViewNavigation) => {
    if (type === 'paypal' && navState.url.includes('/payment/success')) {
      setVerifying(true);
      try {
        const res = await capturePayPal({ paypalOrderId, orderId }).unwrap();
        if (res.success) {
          navigation.replace('PaymentSuccess', { order: res.data, invoiceUrl: res.data.invoice?.pdfUrl, paymentMethod: 'paypal' });
        }
      } catch (e: any) {
        navigation.replace('PaymentFailed', { error: e.data?.message || 'PayPal capture failed', orderId });
      }
    } else if (type === 'paypal' && navState.url.includes('/payment/cancel')) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          disabled={verifying}
          style={styles.backBtn}
        >
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Secure Payment</Text>
          <View style={styles.secureBadge}>
            <Lock size={10} color="#16A34A" />
            <Text style={styles.secureText}>Encrypted</Text>
          </View>
        </View>

        <View style={styles.gatewayBadge}>
          <Globe size={14} color="#64748B" />
          <Text style={styles.gatewayText}>{type?.toUpperCase() || 'GATEWAY'}</Text>
        </View>
      </View>

      <View style={styles.webviewWrapper}>
        <WebView
          source={htmlContent ? { html: htmlContent } : { uri: url }}
          onMessage={handleMessage}
          onNavigationStateChange={onNavigationStateChange}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => setError(true)}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <MotiView
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={styles.loadingInner}
              >
                <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
                <Text style={styles.loadingLabel}>Initializing secure gateway...</Text>
                <Text style={styles.loadingSub}>Do not close or refresh this page</Text>
              </MotiView>
            </View>
          )}
        />
      </View>

      {verifying && (
        <MotiView 
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={styles.overlay}
        >
          <BlurView intensity={20} style={StyleSheet.absoluteFill} />
          <View style={styles.overlayCard}>
            <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
            <Text style={styles.verifyingTitle}>Verifying Transaction</Text>
            <Text style={styles.verifyingSub}>Finishing up your order. This will only take a moment.</Text>
          </View>
        </MotiView>
      )}

      {error && (
        <MotiView 
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.errorOverlay}
        >
          <XCircle size={64} color="#EF4444" />
          <Text style={styles.errorTitle}>Gateway Connection Failed</Text>
          <Text style={styles.errorSub}>Please check your internet and try again</Text>
          <TouchableOpacity 
            style={styles.retryBtn} 
            onPress={() => {
              setError(false);
              setLoading(true);
            }}
          >
            <LinearGradient 
              colors={[daisyTheme.colors.primary, '#0C2D6B']}
              style={styles.retryBtnGrad}
            >
              <RefreshCw size={18} color="#FFF" />
              <Text style={styles.retryBtnText}>Retry Connection</Text>
            </LinearGradient>
          </TouchableOpacity>
        </MotiView>
      )}

      <View style={[styles.bottomSafety, { paddingBottom: insets.bottom + 10 }]}>
        <ShieldCheck size={14} color="#94A3B8" />
        <Text style={styles.safetyText}>Nexus Payment Protection Active</Text>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9'
  },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitleContainer: { flex: 1, marginLeft: 16 },
  headerTitle: { fontSize: 17, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  secureBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  secureText: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, color: '#16A34A', textTransform: 'uppercase' },
  
  gatewayBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#F1F5F9' },
  gatewayText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B' },

  webviewWrapper: { flex: 1 },
  
  loadingContainer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  loadingInner: { alignItems: 'center', padding: 40 },
  loadingLabel: { marginTop: 20, fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', textAlign: 'center' },
  loadingSub: { marginTop: 8, fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center' },

  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 100, justifyContent: 'center', alignItems: 'center' },
  overlayCard: { backgroundColor: '#FFF', borderRadius: 28, padding: 32, width: width * 0.8, alignItems: 'center', ...daisyTheme.shadow.card },
  verifyingTitle: { marginTop: 20, fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  verifyingSub: { marginTop: 8, fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', lineHeight: 20 },

  errorOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: '#FFF', zIndex: 101, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorTitle: { marginTop: 20, fontSize: 20, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', textAlign: 'center' },
  errorSub: { marginTop: 8, fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', marginBottom: 32 },
  retryBtn: { height: 56, width: '100%', borderRadius: 18, overflow: 'hidden', ...daisyTheme.shadow.button },
  retryBtnGrad: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  retryBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },

  bottomSafety: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#F8FAFC', paddingTop: 12 },
  safetyText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8' }
});

export default PaymentWebViewScreen;
