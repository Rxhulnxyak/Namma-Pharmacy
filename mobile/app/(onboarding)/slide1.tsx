import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { MotiView, MotiText } from 'moti';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import OnboardingLayout from '../../src/components/OnboardingLayout';

const Slide1 = () => {
  const router = useRouter();

  const renderIllustration = () => (
    <MotiView
      from={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'timing', duration: 600 }}
    >
      <Svg width="160" height="160" viewBox="0 0 160 160">
        <Circle cx="80" cy="80" r="70" fill="#E3F2FD" opacity="0.5" />
        <Rect x="50" y="40" width="60" height="80" rx="8" fill="#FFFFFF" stroke="#1565C0" strokeWidth="2" />
        <Path d="M60 60 H100 M60 80 H100 M60 100 H85" stroke="#BBDEFB" strokeWidth="2" strokeLinecap="round" />
        <Circle cx="110" cy="110" r="20" fill="#1565C0" />
        <Path d="M102 110 H118 M110 102 V118" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </Svg>
    </MotiView>
  );

  return (
    <OnboardingLayout
      currentSlide={1}
      heroIllustration={renderIllustration()}
      onNext={() => router.push('/(onboarding)/slide2')}
      onSkip={() => router.replace('/(auth)/login')}
    >
      <MotiText
        from={{ opacity: 0, translateX: -20 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ delay: 200 }}
        style={styles.heading}
      >
        Order Medicines{"\n"}Easily
      </MotiText>
      <MotiText
        from={{ opacity: 0, translateX: -20 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ delay: 350 }}
        style={styles.body}
      >
        Browse through thousands of medicines and healthcare products from the comfort of your home.
      </MotiText>
    </OnboardingLayout>
  );
};

const styles = StyleSheet.create({
  heading: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 26,
    color: '#0C2D6B',
    lineHeight: 34,
  },
  body: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 14,
    color: '#5B7FA6',
    lineHeight: 22,
    marginTop: 10,
  },
});

export default Slide1;
