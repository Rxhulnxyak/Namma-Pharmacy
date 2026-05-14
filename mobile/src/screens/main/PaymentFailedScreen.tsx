import React from 'react';
import {
  StyleSheet, View, Text, TouchableOpacity, Dimensions, StatusBar
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  XCircle, 
  RefreshCw, 
  CreditCard, 
  Home, 
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  ChevronRight
} from 'lucide-react-native';
import { MotiView, MotiText } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

const PaymentFailedScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { error, orderId } = route.params || {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Dynamic Background */}
      <View style={StyleSheet.absoluteFill}>
        <View style={[styles.bgCircle, { top: -100, right: -50, backgroundColor: '#FEF2F2' }]} />
        <View style={[styles.bgCircle, { bottom: -100, left: -50, backgroundColor: '#FFF' }]} />
      </View>

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction Status</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <MotiView
          from={{ opacity: 0, scale: 0.5, rotate: '-15deg' }}
          animate={{ opacity: 1, scale: 1, rotate: '0deg' }}
          transition={{ type: 'spring', damping: 12 }}
          style={styles.iconWrapper}
        >
          <View style={styles.errorCircle}>
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.circleGrad}>
              <XCircle size={60} color="#FFF" strokeWidth={2.5} />
            </LinearGradient>
          </View>
          <MotiView 
            from={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ loop: true, duration: 2000, type: 'timing' }}
            style={styles.pulseRing}
          />
        </MotiView>

        <MotiText 
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 300 }}
          style={styles.title}
        >
          Payment Declined
        </MotiText>
        
        <MotiText 
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ delay: 400 }}
          style={styles.errorText}
        >
          {error || "We couldn't process your transaction at this time. Please check your payment details."}
        </MotiText>
        
        <MotiView 
          from={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 500 }}
          style={styles.infoCard}
        >
          <AlertCircle size={20} color={daisyTheme.colors.primary} />
          <Text style={styles.infoText}>
            Your order is still safe in our records with ID: <Text style={{ fontFamily: daisyTheme.fonts.bodyBold }}>#{orderId?.slice(-6).toUpperCase() || 'N/A'}</Text>
          </Text>
        </MotiView>

        <View style={styles.actions}>
          <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 600 }}>
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.primaryBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                navigation.goBack();
              }}
            >
              <LinearGradient 
                colors={[daisyTheme.colors.primary, '#0C2D6B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                <RefreshCw size={18} color="#FFF" />
                <Text style={styles.primaryBtnText}>Retry Transaction</Text>
              </LinearGradient>
            </TouchableOpacity>
          </MotiView>

          <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 700 }}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('Checkout')}
            >
              <CreditCard size={18} color={daisyTheme.colors.primary} />
              <Text style={styles.secondaryBtnText}>Change Payment Method</Text>
              <ChevronRight size={18} color={daisyTheme.colors.primary} />
            </TouchableOpacity>
          </MotiView>

          <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 800 }}>
            <TouchableOpacity
              style={styles.textBtn}
              onPress={() => navigation.navigate('Main', { screen: 'Home' })}
            >
              <Home size={18} color="#64748B" />
              <Text style={styles.textBtnLabel}>Return to Dashboard</Text>
            </TouchableOpacity>
          </MotiView>
        </View>

        <View style={styles.footer}>
          <ShieldCheck size={14} color="#94A3B8" />
          <Text style={styles.footerText}>Secure 256-bit Encrypted Checkout</Text>
        </View>
      </View>
    </View>
  );
};



const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  bgCircle: { position: 'absolute', width: 300, height: 300, borderRadius: 150, opacity: 0.5 },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFF' 
  },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  iconWrapper: { marginBottom: 32, position: 'relative', width: 120, height: 120, justifyContent: 'center', alignItems: 'center' },
  errorCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#FFF', padding: 4, ...daisyTheme.shadow.card, shadowColor: '#EF4444' },
  circleGrad: { flex: 1, borderRadius: 46, justifyContent: 'center', alignItems: 'center' },
  pulseRing: { position: 'absolute', width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: '#EF4444' },
  
  title: { fontSize: 26, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginBottom: 12 },
  errorText: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },
  
  infoCard: { 
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#EFF6FF', 
    borderRadius: 20, padding: 16, marginVertical: 32, borderWidth: 1, borderColor: '#DBEAFE' 
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#1E40AF' },
  
  actions: { width: '100%', gap: 16 },
  primaryBtn: { height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  btnGradient: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  primaryBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  
  secondaryBtn: { 
    height: 58, borderRadius: 20, backgroundColor: '#FFF', 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    paddingHorizontal: 20, borderWidth: 1, borderColor: '#F1F5F9', ...daisyTheme.shadow.card 
  },
  secondaryBtnText: { flex: 1, marginLeft: 12, fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  
  textBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, padding: 12 },
  textBtnLabel: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B' },
  
  footer: { position: 'absolute', bottom: 40, flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8', letterSpacing: 0.5 }
});

export default PaymentFailedScreen;
