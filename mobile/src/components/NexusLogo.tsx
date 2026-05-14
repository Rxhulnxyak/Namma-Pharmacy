import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { MotiView } from 'moti';
import daisyTheme from '../theme/daisyTheme';

const NexusLogo = () => {
  return (
    <MotiView 
      from={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', damping: 12 }}
      style={styles.card}
    >
      <View style={styles.logoContainer}>
        <Svg width="56" height="56" viewBox="0 0 56 56">
          <G>
            {/* Main outer ring */}
            <Circle
              cx="28"
              cy="28"
              r="26"
              stroke={daisyTheme.colors.primary}
              strokeWidth="2.5"
              fill="none"
              strokeOpacity={0.2}
            />
            {/* Top-right leaf arc - Medical/Health Symbolism */}
            <Path
              d="M 28 2 A 26 26 0 0 1 54 28"
              stroke={daisyTheme.colors.primary}
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          </G>
        </Svg>
        
        <View style={styles.textOverlay}>
          <Text style={styles.logoText}>
            N <Text style={styles.plus}>+</Text> P
          </Text>
        </View>
      </View>
    </MotiView>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.1,
  },
  logoContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  textOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  logoText: {
    fontSize: 16,
    fontFamily: daisyTheme.fonts.heading,
    color: daisyTheme.colors.primary,
    letterSpacing: -0.5,
  },
  plus: {
    fontSize: 12,
    fontFamily: daisyTheme.fonts.heading,
    color: '#EF4444', // Medical Red for the plus
  },
});

export default NexusLogo;
