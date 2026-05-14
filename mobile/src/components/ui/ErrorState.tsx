import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { AlertCircle, WifiOff, PackageOpen, RefreshCcw, ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

interface ErrorStateProps {
  type: 'network' | 'server' | 'empty';
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  type,
  title: customTitle,
  message,
  onRetry,
}) => {
  const config = {
    network: {
      Icon: WifiOff,
      title: 'Connectivity Issue',
      defaultMsg: "We couldn't connect to our servers. Please check your internet connection.",
      color: '#3B82F6',
      bgColor: '#EFF6FF',
    },
    server: {
      Icon: AlertCircle,
      title: 'Server Error',
      defaultMsg: "Something went wrong on our end. We're working on fixing it shortly.",
      color: '#EF4444',
      bgColor: '#FEF2F2',
    },
    empty: {
      Icon: PackageOpen,
      title: 'No Results Found',
      defaultMsg: "We couldn't find what you're looking for at the moment. Try a different search.",
      color: '#10B981',
      bgColor: '#F0FDF4',
    },
  };

  const { Icon, title, defaultMsg, color, bgColor } = config[type];

  return (
    <View style={styles.container}>
      <MotiView
        from={{ opacity: 0, scale: 0.9, translateY: 10 }}
        animate={{ opacity: 1, scale: 1, translateY: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        style={styles.content}
      >
        <View style={[styles.iconOuter, { backgroundColor: bgColor }]}>
          <MotiView
            from={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ loop: true, type: 'timing', duration: 2000 }}
            style={[styles.iconInner, { backgroundColor: color + '20' }]}
          >
            <Icon size={48} color={color} strokeWidth={1.5} />
          </MotiView>
        </View>

        <Text style={styles.title}>{customTitle || title}</Text>
        <Text style={styles.message}>{message || defaultMsg}</Text>

        {onRetry && (
          <TouchableOpacity 
            activeOpacity={0.9} 
            style={styles.button} 
            onPress={onRetry}
          >
            <LinearGradient 
              colors={[daisyTheme.colors.primary, '#0C2D6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGrad}
            >
              <RefreshCcw size={18} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Try Again</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </MotiView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#FFF'
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  iconInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontFamily: daisyTheme.fonts.heading,
    color: '#0C2D6B',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    fontFamily: daisyTheme.fonts.body,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 40,
    lineHeight: 24,
  },
  button: {
    height: 56,
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    ...daisyTheme.shadow.button,
  },
  btnGrad: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: daisyTheme.fonts.bodyBold,
  },
});
