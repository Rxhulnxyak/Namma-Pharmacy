import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View, Dimensions } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

interface Category {
  name: string;
  icon: string;
}

interface CategoryTabsProps {
  categories: Category[];
  selectedCategory: string;
  onSelect: (name: string) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ categories, selectedCategory, onSelect }) => {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
        decelerationRate="fast"
      >
        {categories.map((cat, index) => {
          const isActive = selectedCategory === cat.name;
          return (
            <MotiView
              key={cat.name}
              from={{ opacity: 0, scale: 0.9, translateX: 20 }}
              animate={{ opacity: 1, scale: 1, translateX: 0 }}
              transition={{ 
                type: 'spring', 
                damping: 20, 
                delay: index * 50 
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  onSelect(cat.name);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.8}
                style={[
                  styles.tab,
                  isActive && styles.activeTab
                ]}
              >
                <MotiView 
                  animate={{ scale: isActive ? 1.2 : 1 }}
                  transition={{ type: 'spring', damping: 10 }}
                >
                  <Text style={styles.emoji}>{cat.icon}</Text>
                </MotiView>
                <Text style={[
                  styles.label,
                  isActive && styles.activeLabel
                ]}>
                  {cat.name}
                </Text>
                
                {isActive && (
                  <MotiView 
                    layout={Transition}
                    from={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={styles.activeDot}
                  />
                )}
              </TouchableOpacity>
            </MotiView>
          );
        })}
      </ScrollView>
    </View>
  );
};

const Transition = {
  type: 'spring',
  damping: 20,
  stiffness: 150,
} as const;

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 16,
    backgroundColor: '#FFF'
  },
  container: {
    paddingHorizontal: 20,
    gap: 12,
  },
  tab: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    gap: 10,
    position: 'relative',
  },
  activeTab: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
    ...daisyTheme.shadow.card,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.08,
  },
  emoji: {
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color: '#64748B',
  },
  activeLabel: {
    color: '#1E40AF',
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3B82F6',
    marginLeft: 4,
  }
});
