import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MotiView, MotiText } from 'moti';
import { useRouter } from 'expo-router';
import Svg, { Rect, Circle, Line } from 'react-native-svg';
import { Easing } from 'react-native-reanimated';
import OnboardingLayout from '../../src/components/OnboardingLayout';

const Slide2 = () => {
  const router = useRouter();

  const renderIllustration = () => (
    <MotiView
      from={{ scale: 0.75, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: 'timing',
        duration: 600,
        easing: Easing.out(Easing.back(1.5)),
      }}
      style={styles.illustrationMain}
    >
      <View style={styles.cardContainer}>
        {/* White Card */}
        <MotiView
          from={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{
            type: 'timing',
            duration: 1000,
            loop: true,
            repeatReverse: true,
            easing: Easing.inOut(Easing.ease),
          }}
          style={styles.whiteCard}
        >
          <Svg width="90" height="90" viewBox="0 0 90 90">
            {/* White card background and border handled by View style for shadow support */}
            
            {/* Document Shape */}
            <Rect
              x="20"
              y="14"
              width="50"
              height="62"
              rx="6"
              fill="#E3F2FD"
              stroke="#1565C0"
              strokeWidth="1.5"
            />
            
            {/* Prescription Lines */}
            <Line x1="30" y1="30" x2="60" y2="30" stroke="#1565C0" strokeWidth="2" strokeLinecap="round" />
            <Line x1="30" y1="38" x2="60" y2="38" stroke="#BBDEFB" strokeWidth="1.5" strokeLinecap="round" />
            <Line x1="30" y1="44" x2="52" y2="44" stroke="#BBDEFB" strokeWidth="1.5" strokeLinecap="round" />
            <Line x1="30" y1="50" x2="48" y2="50" stroke="#BBDEFB" strokeWidth="1.5" strokeLinecap="round" />

            {/* Bottom-right Badge */}
            <Circle cx="62" cy="62" r="12" fill="#1565C0" />
            {/* Plus Symbol */}
            <Line x1="57" y1="62" x2="67" y2="62" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <Line x1="62" y1="57" x2="62" y2="67" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </Svg>
        </MotiView>
      </View>
    </MotiView>
  );

  return (
    <OnboardingLayout
      currentSlide={2}
      heroIllustration={renderIllustration()}
      onNext={() => router.push('/(onboarding)/slide3')}
      onSkip={() => router.replace('/(auth)/login')}
    >
      {/* Heading Animation */}
      <MotiText
        from={{ opacity: 0, translateX: -24 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: 'timing', duration: 500, delay: 200 }}
        style={styles.heading}
      >
        Upload Prescriptions{"\n"}Instantly
      </MotiText>

      {/* Body Animation */}
      <MotiText
        from={{ opacity: 0, translateX: -24 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: 'timing', duration: 500, delay: 350 }}
        style={styles.body}
      >
        Snap a photo of your prescription. Our pharmacists verify and process your order within minutes.
      </MotiText>

      {/* Chips Animation */}
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400, delay: 500 }}
        style={styles.chipsRow}
      >
        <View style={[styles.chip, { backgroundColor: '#E3F2FD' }]}>
          <Text style={[styles.chipText, { color: '#1565C0' }]}>Fast Verification</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: '#E8F5E9' }]}>
          <Text style={[styles.chipText, { color: '#2E7D32' }]}>Secure & Private</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: '#FFF3E0' }]}>
          <Text style={[styles.chipText, { color: '#E65100' }]}>24/7 Support</Text>
        </View>
      </MotiView>
    </OnboardingLayout>
  );
};

const styles = StyleSheet.create({
  illustrationMain: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    width: 90,
    height: 90,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#BBDEFB',
    justifyContent: 'center',
    alignItems: 'center',
    // Slight shadow for the card
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  whiteCard: {
    justifyContent: 'center',
    alignItems: 'center',
  },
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
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 10,
  },
});

export default Slide2;
