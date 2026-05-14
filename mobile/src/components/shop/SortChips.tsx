import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View, Platform } from 'react-native';
import { SlidersHorizontal, ChevronDown, Check } from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

interface SortChipsProps {
  selectedSort: string;
  onSortChange: (sort: string) => void;
  onFilterPress: () => void;
  activeFiltersCount: number;
}

const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_asc', label: 'Price: Low-High' },
  { id: 'price_desc', label: 'Price: High-Low' },
  { id: 'discount', label: 'Best Offers' },
  { id: 'new', label: 'Newest' },
];

export const SortChips: React.FC<SortChipsProps> = ({ 
  selectedSort, 
  onSortChange, 
  onFilterPress,
  activeFiltersCount
}) => {
  return (
    <View style={styles.wrapper}>
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => {
          onFilterPress();
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }}
        style={[
          styles.filterBtn,
          activeFiltersCount > 0 && styles.filterBtnActive
        ]}
      >
        <SlidersHorizontal 
          size={18} 
          color={activeFiltersCount > 0 ? 'white' : daisyTheme.colors.primary} 
          strokeWidth={2.5}
        />
        <Text style={[
          styles.filterText,
          activeFiltersCount > 0 && styles.filterTextActive
        ]}>
          Refine
        </Text>
        <AnimatePresence>
          {activeFiltersCount > 0 && (
            <MotiView 
              from={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              style={styles.badge}
            >
              <Text style={styles.badgeText}>{activeFiltersCount}</Text>
            </MotiView>
          )}
        </AnimatePresence>
      </TouchableOpacity>

      <View style={styles.divider} />

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
        decelerationRate="fast"
      >
        {SORT_OPTIONS.map((opt) => {
          const isActive = selectedSort === opt.id;
          return (
            <MotiView
              key={opt.id}
              animate={{ 
                scale: isActive ? 1.02 : 1,
              }}
              transition={{ type: 'spring', damping: 15 }}
            >
              <TouchableOpacity
                onPress={() => {
                  onSortChange(opt.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  isActive && styles.activeChip
                ]}
              >
                {isActive && (
                  <MotiView 
                    from={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ marginRight: 4 }}
                  >
                    <Check size={12} color="#FFF" strokeWidth={3} />
                  </MotiView>
                )}
                <Text style={[
                  styles.chipText,
                  isActive && styles.activeChipText
                ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            </MotiView>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    gap: 8,
    position: 'relative',
  },
  filterBtnActive: {
    backgroundColor: daisyTheme.colors.primary,
    borderColor: daisyTheme.colors.primary,
    ...daisyTheme.shadow.button,
  },
  filterText: {
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#0C2D6B',
  },
  filterTextActive: {
    color: 'white',
  },
  badge: {
    backgroundColor: '#EF4444',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
    position: 'absolute',
    top: -8,
    right: -6,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#FFF',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 12,
  },
  container: {
    paddingRight: 20,
    gap: 10,
    alignItems: 'center'
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  activeChip: {
    backgroundColor: daisyTheme.colors.primary,
    borderColor: daisyTheme.colors.primary,
    ...daisyTheme.shadow.button,
    shadowColor: daisyTheme.colors.primary,
    shadowOpacity: 0.2,
  },
  chipText: {
    fontSize: 13,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color: '#64748B',
  },
  activeChipText: {
    color: 'white',
    fontFamily: daisyTheme.fonts.bodyBold,
  },
});
