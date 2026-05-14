import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, TouchableOpacity, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Sparkles, Zap, ShieldCheck } from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 40;

const BANNERS = [
  {
    id: '1',
    title: 'Instant Delivery',
    subtitle: 'Medicines at your doorstep in 15 mins',
    tag: 'EXPRESS',
    icon: <Zap size={40} color="#FFF" opacity={0.3} />,
    emoji: '⚡',
    buttonText: 'Order Now',
    colors: ['#0C2D6B', '#1E40AF'],
  },
  {
    id: '2',
    title: 'Up to 30% OFF',
    subtitle: 'Exclusive savings on premium wellness',
    tag: 'WELLNESS',
    icon: <Sparkles size={40} color="#FFF" opacity={0.3} />,
    emoji: '✨',
    buttonText: 'View Offers',
    colors: ['#065F46', '#10B981'],
  },
  {
    id: '3',
    title: 'Verified AI Scan',
    subtitle: 'Upload prescription for 100% accuracy',
    tag: 'SECURE',
    icon: <ShieldCheck size={40} color="#FFF" opacity={0.3} />,
    emoji: '🤖',
    buttonText: 'Try AI Scan',
    colors: ['#4338CA', '#6366F1'],
  },
];

export const PromoBanner = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      let nextIndex = (activeIndex + 1) % BANNERS.length;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeIndex]);

  const renderItem = ({ item, index }: { item: typeof BANNERS[0], index: number }) => (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'timing', duration: 600 }}
    >
      <LinearGradient
        colors={item.colors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.content}>
          <View style={styles.textColumn}>
            <View style={styles.tagContainer}>
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{item.subtitle}</Text>
            
            <TouchableOpacity 
              activeOpacity={0.9} 
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              style={styles.button}
            >
              <Text style={styles.buttonText}>{item.buttonText}</Text>
              <ChevronRight size={14} color="#0C2D6B" strokeWidth={3} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.iconContainer}>
            <View style={styles.absoluteIcon}>{item.icon}</View>
            <Text style={styles.emoji}>{item.emoji}</Text>
          </View>
        </View>
      </LinearGradient>
    </MotiView>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={BANNERS}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={BANNER_WIDTH + 16}
        decelerationRate="fast"
        onMomentumScrollEnd={(e) => {
          setActiveIndex(Math.round(e.nativeEvent.contentOffset.x / (BANNER_WIDTH + 16)));
        }}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item.id}
      />
      
      <View style={styles.dots}>
        {BANNERS.map((_, i) => {
          const isActive = activeIndex === i;
          return (
            <MotiView 
              key={i} 
              animate={{ 
                width: isActive ? 24 : 8,
                opacity: isActive ? 1 : 0.3,
                backgroundColor: isActive ? daisyTheme.colors.primary : '#94A3B8'
              }}
              transition={{ type: 'spring', damping: 15 }}
              style={styles.dot} 
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 190,
    marginTop: 8,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  banner: {
    width: BANNER_WIDTH,
    height: 156,
    borderRadius: 28,
    marginRight: 16,
    padding: 24,
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.15,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textColumn: {
    flex: 1,
    paddingRight: 12,
  },
  tagContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  tagText: {
    color: '#FFF',
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
    letterSpacing: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: daisyTheme.fonts.heading,
    color: '#FFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: daisyTheme.fonts.bodyMedium,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    ...daisyTheme.shadow.button,
  },
  buttonText: {
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#0C2D6B',
    marginRight: 6,
  },
  iconContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  absoluteIcon: {
    position: 'absolute',
    transform: [{ scale: 2 }],
  },
  emoji: {
    fontSize: 44,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
