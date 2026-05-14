import React from 'react';
import { StyleSheet, View, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import daisyTheme from '../../theme/daisyTheme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  borderRadius?: number;
}

const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  intensity = 30, 
  tint = 'light',
  borderRadius = 24
}) => {
  return (
    <View style={[
      styles.container, 
      { borderRadius },
      style
    ]}>
      <BlurView intensity={intensity} style={styles.blur} tint={tint}>
        <View style={styles.content}>
          {children}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05,
  },
  blur: {
    width: '100%',
  },
  content: {
    padding: 20,
  },
});

export default GlassCard;
