import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Pressable,
  Image,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity
} from 'react-native';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ArrowRight, PartyPopper, User as UserIcon, ShieldCheck } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';

import daisyTheme from '../../theme/daisyTheme';

const { width, height } = Dimensions.get('window');

export default function LoginSuccessScreen({ route, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { user, provider, isNewUser } = route.params || {};

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const greetingText = isNewUser
    ? `Welcome aboard, ${user?.name?.split(' ')[0] || 'User'}!`
    : `Welcome back, ${user?.name?.split(' ')[0] || 'User'}!`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Immersive Background */}
      <View style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['#0C2D6B', '#1E40AF', '#3B82F6']} style={StyleSheet.absoluteFill} />
        {Array.from({ length: 5 }).map((_, i) => (
          <MotiView
            key={i}
            from={{ scale: 1, opacity: 0.1, translateX: Math.random() * width, translateY: Math.random() * height }}
            animate={{ 
              scale: [1, 1.3, 1], 
              opacity: [0.1, 0.25, 0.1],
              translateX: (Math.random() * width), 
              translateY: (Math.random() * height)
            }}
            transition={{ duration: 8000 + i * 1000, loop: true, type: 'timing' }}
            style={[styles.bgCircle, { width: 250, height: 250, borderRadius: 125 }]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <MotiView 
          from={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 10 }}
          style={styles.iconWrapper}
        >
          <View style={styles.outerRing}>
            <MotiView 
              from={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ loop: true, duration: 2000, type: 'timing' }}
              style={styles.pulseRing}
            />
            <View style={styles.successCircle}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.circleGrad}>
                <Check size={48} color="#FFF" strokeWidth={4} />
              </LinearGradient>
            </View>
          </View>
          <MotiView 
            from={{ rotate: '0deg', scale: 0 }}
            animate={{ rotate: '15deg', scale: 1 }}
            transition={{ delay: 500, type: 'spring' }}
            style={styles.floatingTag}
          >
            <PartyPopper size={20} color={daisyTheme.colors.primary} />
          </MotiView>
        </MotiView>

        <View style={styles.textCenter}>
          <MotiText 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay:300 }}
            style={styles.title}
          >
            {greetingText}
          </MotiText>
          <MotiText 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 450 }}
            style={styles.subtitle}
          >
            {isNewUser 
              ? "Your digital healthcare profile is initialized and ready." 
              : "Authentication successful. Accessing your personal records."}
          </MotiText>
        </View>

        <MotiView 
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 700 }}
          style={styles.userCard}
        >
          <BlurView intensity={30} tint="light" style={styles.userBlur}>
            <View style={styles.avatarBox}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.initials}>
                  <UserIcon size={24} color={daisyTheme.colors.primary} />
                </View>
              )}
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.name}>{user?.name || 'Nexus Member'}</Text>
              <View style={styles.statusRow}>
                <ShieldCheck size={12} color={daisyTheme.colors.success} />
                <Text style={styles.verified}>Identity Verified</Text>
              </View>
            </View>
          </BlurView>
        </MotiView>

        <MotiView 
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1000 }}
          style={styles.footer}
        >
          <TouchableOpacity 
            activeOpacity={0.9} 
            style={styles.homeBtn}
            onPress={() => navigation.replace('Main')}
          >
            <LinearGradient colors={['#FFF', '#F1F5F9']} style={styles.btnGrad}>
              <Text style={styles.btnLabel}>Enter Dashboard</Text>
              <ArrowRight size={20} color={daisyTheme.colors.primary} strokeWidth={2.5} />
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.autoText}>Auto-redirecting in a moment...</Text>
        </MotiView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C2D6B' },
  bgCircle: { position: 'absolute', backgroundColor: '#FFF' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  
  iconWrapper: { marginBottom: 40, position: 'relative' },
  outerRing: { width: 140, height: 140, justifyContent: 'center', alignItems: 'center' },
  pulseRing: { position: 'absolute', width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#10B981' },
  successCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#FFF', padding: 4, ...daisyTheme.shadow.card, shadowColor: '#10B981' },
  circleGrad: { flex: 1, borderRadius: 46, justifyContent: 'center', alignItems: 'center' },
  floatingTag: { position: 'absolute', top: 0, right: 0, backgroundColor: '#FFF', padding: 10, borderRadius: 15, elevation: 5 },

  textCenter: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 26, fontFamily: daisyTheme.fonts.heading, color: '#FFF', textAlign: 'center' },
  subtitle: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 12, lineHeight: 22 },

  userCard: { width: '100%', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  userBlur: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatarBox: { width: 56, height: 56, borderRadius: 20, backgroundColor: '#FFF', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  avatar: { width: '100%', height: '100%' },
  initials: { flex: 1, backgroundColor: '#EFF6FF', width: '100%', justifyContent: 'center', alignItems: 'center' },
  userDetails: { flex: 1 },
  name: { fontSize: 18, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  verified: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyBold, color: '#10B981', textTransform: 'uppercase', letterSpacing: 0.5 },

  footer: { position: 'absolute', bottom: 60, width: '100%', alignItems: 'center' },
  homeBtn: { width: '100%', height: 58, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  btnGrad: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  btnLabel: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },
  autoText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.5)', marginTop: 20 }
});
