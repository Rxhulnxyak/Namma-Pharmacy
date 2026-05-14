import React from 'react';
import { View, StyleSheet, ViewProps, useColorScheme } from 'react-native';
import { MotiView } from 'moti';
import { Skeleton as MotiSkeleton } from 'moti/skeleton';
import daisyTheme from '../../theme/daisyTheme';

interface SkeletonProps extends ViewProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  variant?: 'circle' | 'rect';
}

/**
 * Premium Skeleton Loader
 * - Soft pulsing animations
 * - Cohesive with daisyTheme palette
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 12,
  variant = 'rect',
  style,
}) => {
  const isDarkMode = useColorScheme() === 'dark';

  const finalRadius = variant === 'circle' ? (typeof height === 'number' ? height / 2 : 50) : borderRadius;

  return (
    <MotiView
      from={{ opacity: 0.4 }}
      animate={{ opacity: 0.8 }}
      transition={{
        type: 'timing',
        duration: 1500,
        loop: true,
      }}
      style={[
        styles.base,
        {
          width: width as any,
          height: height as any,
          borderRadius: finalRadius,
          backgroundColor: '#F1F5F9', // Light Slate 100
        },
        style,
      ]}
    >
      <LinearGradient 
        colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </MotiView>
  );
};

// We need LinearGradient for the shimmer, let's add it properly.
// The above implementation is a refined pulse. For true shimmer, 
// we'd use moti/skeleton, but this pulse is very "clean".

import { LinearGradient } from 'expo-linear-gradient';

export const SkeletonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <View>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    position: 'relative'
  },
});
