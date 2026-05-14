import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { MotiView } from 'moti';
import daisyTheme from '../../theme/daisyTheme';

const { width, height } = Dimensions.get('window');

const AuthBackground = () => {
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Background Base */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: daisyTheme.colors.base100 }]} />

      {/* Dot Grid Texture */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <Pattern
              id="dotGrid"
              x="0"
              y="0"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <Circle
                cx="2"
                cy="2"
                r="1"
                fill={daisyTheme.colors.paleBlue}
              />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#dotGrid)" />
        </Svg>
      </View>

      {/* Mesh Orb Glows */}
      <MotiView
        from={{ scale: 0.9 }}
        animate={{ scale: 1.1 }}
        transition={{
          type: 'timing',
          duration: 5000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, styles.orb1]}
      />

      <MotiView
        from={{ scale: 1.1 }}
        animate={{ scale: 0.9 }}
        transition={{
          type: 'timing',
          duration: 4000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, styles.orb2]}
      />

      <MotiView
        from={{ opacity: 0.4 }}
        animate={{ opacity: 1.0 }}
        transition={{
          type: 'timing',
          duration: 6000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, styles.orb3]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    pointerEvents: 'none',
  },
  orb1: {
    top: -80,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(21,101,192,0.08)',
  },
  orb2: {
    top: -40,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(3,169,244,0.06)',
  },
  orb3: {
    bottom: -60,
    alignSelf: 'center',
    width: 300,
    height: 180,
    borderRadius: 150,
    backgroundColor: 'rgba(21,101,192,0.05)',
  },
});

export default AuthBackground;
