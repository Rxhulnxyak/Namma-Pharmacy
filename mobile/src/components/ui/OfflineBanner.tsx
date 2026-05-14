import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Platform, StatusBar } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { WifiOff, Wifi, CloudOff, CheckCircle2 } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNetworkStatus } from '../../hooks/NetworkContext';
import daisyTheme from '../../theme/daisyTheme';

/**
 * Premium Offline Banner
 * - Sophisticated slide-down feedback
 * - Glassmorphism effects for a high-end feel
 */
export const OfflineBanner = () => {
  const { isOnline } = useNetworkStatus();
  const [showBackOnline, setShowBackOnline] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (isOnline) {
      setShowBackOnline(true);
      const timer = setTimeout(() => setShowBackOnline(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  return (
    <AnimatePresence>
      {!isOnline ? (
        <MotiView
          from={{ translateY: -120, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          exit={{ translateY: -120, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 150 }}
          style={[styles.banner, styles.offline, { paddingTop: insets.top }]}
        >
          <View style={styles.content}>
            <View style={styles.iconCircle}>
              <CloudOff size={14} color="#B45309" strokeWidth={2.5} />
            </View>
            <Text style={styles.offlineText}>Connection Lost. Browsing offline mode.</Text>
          </View>
        </MotiView>
      ) : showBackOnline ? (
        <MotiView
          from={{ translateY: -120, opacity: 0 }}
          animate={{ translateY: 0, opacity: 1 }}
          exit={{ translateY: -120, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 150 }}
          style={[styles.banner, styles.online, { paddingTop: insets.top }]}
        >
          <View style={styles.content}>
            <View style={[styles.iconCircle, { backgroundColor: '#DCFCE7' }]}>
              <CheckCircle2 size={14} color="#15803D" strokeWidth={2.5} />
            </View>
            <Text style={styles.onlineText}>Back Online! Syncing your data...</Text>
          </View>
        </MotiView>
      ) : null}
    </AnimatePresence>
  );
};

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingBottom: 12,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  offline: {
    backgroundColor: '#FFFBEB',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
  },
  online: {
    backgroundColor: '#F0FDF4',
    borderBottomWidth: 1,
    borderBottomColor: '#BBF7D0',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  offlineText: {
    color: '#92400E',
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodyBold,
    letterSpacing: -0.2,
  },
  onlineText: {
    color: '#15803D',
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodyBold,
    letterSpacing: -0.2,
  },
});
