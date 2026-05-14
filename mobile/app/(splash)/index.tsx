import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, StatusBar } from 'react-native';
import { MotiView, MotiText } from 'moti';
import { Easing } from 'react-native-reanimated';
import { useFonts, Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { useRouter } from 'expo-router';
import NexusLogo from '../../src/components/NexusLogo';

const { width } = Dimensions.get('window');

const SplashScreen = () => {
  const router = useRouter();
  const [loadingProgress] = useState(new Animated.Value(0));

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      // Step 4: Loading bar animation (starts at 900ms)
      Animated.timing(loadingProgress, {
        toValue: 1,
        duration: 1800,
        delay: 900,
        useNativeDriver: false,
      }).start();

      // Step 5: Navigate to onboarding (at 2800ms)
      const timer = setTimeout(() => {
        router.replace('/(onboarding)/slide1');
      }, 2800);

      return () => clearTimeout(timer);
    }
  }, [fontsLoaded, loadingProgress, router]);

  if (!fontsLoaded) {
    return null;
  }

  const progressWidth = loadingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Decorative Waves */}
      <View style={styles.wavesContainer}>
        <View style={[styles.wave, styles.wave1]} />
        <View style={[styles.wave, styles.wave2]} />
      </View>

      {/* Center Content */}
      <View style={styles.centerContent}>
        {/* Step 1: Logo Animation */}
        <MotiView
          from={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            type: 'timing',
            duration: 700,
            easing: Easing.out(Easing.back(1.5)),
          }}
        >
          <NexusLogo />
        </MotiView>

        <View style={styles.gap} />

        {/* Step 2: App Name Animation */}
        <MotiText
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: 'timing',
            duration: 500,
            delay: 400,
          }}
          style={styles.appName}
        >
          NEXUS PHARMACY
        </MotiText>

        {/* Step 3: Tagline Animation */}
        <MotiText
          from={{ opacity: 0, translateY: 15 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{
            type: 'timing',
            duration: 400,
            delay: 700,
          }}
          style={styles.tagline}
        >
          Your Health · Delivered
        </MotiText>
      </View>

      {/* Loading Bar */}
      <View style={styles.loadingContainer}>
        <View style={styles.loadingTrack}>
          <Animated.View style={[styles.loadingFill, { width: progressWidth }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wavesContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 180,
    alignItems: 'center',
  },
  wave: {
    position: 'absolute',
    width: width * 1.5,
    borderRadius: 9999,
  },
  wave1: {
    backgroundColor: '#DBEAFE',
    height: 180,
    bottom: 0,
    opacity: 0.6,
  },
  wave2: {
    backgroundColor: '#BFDBFE',
    height: 130,
    bottom: 10,
    opacity: 0.4,
  },
  centerContent: {
    alignItems: 'center',
    marginBottom: 60, // Slightly above middle
  },
  gap: {
    height: 14,
  },
  appName: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 18,
    color: '#1565C0',
    letterSpacing: 3,
    marginBottom: 4,
  },
  tagline: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: '#5B7FA6',
    letterSpacing: 2,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
  },
  loadingTrack: {
    width: 64,
    height: 3,
    backgroundColor: '#BBDEFB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingFill: {
    height: '100%',
    backgroundColor: '#1565C0',
    borderRadius: 2,
  },
});

export default SplashScreen;
