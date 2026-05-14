import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import daisyTheme from '../../theme/daisyTheme';

interface PasswordStrengthProps {
  password: string;
}

const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
  if (password.length === 0) return null;

  const getScore = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*]/.test(password)) score++;
    return score;
  };

  const score = getScore();
  const anims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    anims.forEach((anim, index) => {
      Animated.timing(anim, {
        toValue: index < score ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    });
  }, [score]);

  const getLabelAndColor = () => {
    switch (score) {
      case 1: return { label: 'Weak', color: '#C62828' };
      case 2: return { label: 'Fair', color: '#F57F17' };
      case 3: return { label: 'Good', color: '#0288D1' };
      case 4: return { label: 'Strong', color: '#2E7D32' };
      default: return { label: 'Weak', color: '#C62828' };
    }
  };

  const { label, color } = getLabelAndColor();

  return (
    <View style={styles.container}>
      <View style={styles.barsRow}>
        {anims.map((anim, index) => (
          <View key={index} style={styles.barTrack}>
            <Animated.View 
              style={[
                styles.barFill, 
                { 
                  backgroundColor: color,
                  width: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  })
                }
              ]} 
            />
          </View>
        ))}
      </View>
      <View style={styles.labelRow}>
        <Text style={styles.leftLabel}>Strength</Text>
        <Text style={[styles.rightLabel, { color }]}>{label}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 8, marginBottom: 4 },
  barsRow: { flexDirection: 'row', gap: 4, height: 4 },
  barTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E3F2FD', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 2 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  leftLabel: { fontFamily: daisyTheme.fonts.body, fontSize: 11, color: daisyTheme.colors.textSecondary },
  rightLabel: { fontFamily: daisyTheme.fonts.bodySemiBold, fontSize: 11 },
});

export default PasswordStrength;
