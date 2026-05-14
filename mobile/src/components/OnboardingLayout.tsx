import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, SafeAreaView } from 'react-native';
import { MotiView } from 'moti';

const { width } = Dimensions.get('window');

interface OnboardingLayoutProps {
  children: React.ReactNode;
  heroIllustration: React.ReactNode;
  currentSlide: number;
  totalSlides?: number;
  onNext: () => void;
  onSkip: () => void;
}

const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({
  children,
  heroIllustration,
  currentSlide,
  totalSlides = 3,
  onNext,
  onSkip,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Hero Area */}
      <View style={styles.heroArea}>
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 600 }}
          style={styles.illustrationContainer}
        >
          {heroIllustration}
        </MotiView>
      </View>

      {/* Content Area */}
      <View style={styles.contentArea}>
        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {Array.from({ length: totalSlides }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentSlide === index + 1 ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        <View style={styles.textContainer}>
          {children}
        </View>

        {/* Footer Navigation */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={onSkip} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onNext}
            style={styles.nextButton}
            activeOpacity={0.8}
          >
            <Text style={styles.nextButtonText}>
              {currentSlide === totalSlides ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  heroArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  illustrationContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  activeDot: {
    width: 24,
    backgroundColor: '#1565C0',
  },
  inactiveDot: {
    width: 6,
    backgroundColor: '#BBDEFB',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  skipText: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 15,
    color: '#5B7FA6',
  },
  nextButton: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonText: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
});

export default OnboardingLayout;
