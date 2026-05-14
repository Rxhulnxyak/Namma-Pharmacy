import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Dimensions, Platform } from 'react-native';
import { X, Check, Filter, RotateCcw, ChevronRight } from 'lucide-react-native';
import Animated, { FadeIn, SlideInDown, FadeOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import daisyTheme from '../../theme/daisyTheme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FilterSheetProps {
  isVisible: boolean;
  onClose: () => void;
  filters: any;
  onApply: (filters: any) => void;
  onClear: () => void;
}

const BRANDS = ['Sun Pharma', 'Cipla', 'Dr Reddy\'s', 'Mankind', 'Abbott', 'Lupin'];

export const FilterSheet: React.FC<FilterSheetProps> = ({ 
  isVisible, 
  onClose, 
  filters: initialFilters, 
  onApply,
  onClear
}) => {
  const [tempFilters, setTempFilters] = useState(initialFilters);

  if (!isVisible) return null;

  const toggleBrand = (brand: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const brands = [...(tempFilters.brands || [])];
    const index = brands.indexOf(brand);
    if (index === -1) brands.push(brand);
    else brands.splice(index, 1);
    setTempFilters({ ...tempFilters, brands });
  };

  const handleApply = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onApply(tempFilters);
    onClose();
  };

  const handleClear = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onClear();
    setTempFilters({});
  };

  return (
    <View style={styles.overlay}>
      <Animated.View 
        entering={FadeIn} 
        exiting={FadeOut} 
        style={styles.backdrop} 
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
      </Animated.View>
      
      <Animated.View 
        entering={SlideInDown.springify().damping(20)} 
        exiting={FadeOut} // SlideOutDown is often buggy with ScrollView
        style={styles.sheet}
      >
        <View style={styles.indicator} />
        
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={styles.iconCircle}>
              <Filter size={18} color={daisyTheme.colors.primary} strokeWidth={2.5} />
            </View>
            <Text style={styles.title}>Refine Shop</Text>
          </View>
          <TouchableOpacity 
            onPress={onClose} 
            style={styles.closeBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X size={20} color="#64748B" strokeWidth={3} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.content} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            
            <View style={styles.row}>
              <View>
                <Text style={styles.rowLabel}>In Stock Only</Text>
                <Text style={styles.rowSub}>Only show currently available items</Text>
              </View>
              <Switch 
                value={tempFilters.inStockOnly} 
                onValueChange={(v) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setTempFilters({...tempFilters, inStockOnly: v});
                }}
                trackColor={{ false: '#E2E8F0', true: daisyTheme.colors.primary }}
                thumbColor={Platform.OS === 'ios' ? '#FFF' : tempFilters.inStockOnly ? '#FFF' : '#F4F3F4'}
              />
            </View>

            <View style={[styles.row, { marginTop: 24 }]}>
              <View>
                <Text style={styles.rowLabel}>OTC Products Only</Text>
                <Text style={styles.rowSub}>No prescription required for these</Text>
              </View>
              <Switch 
                value={tempFilters.otcOnly} 
                onValueChange={(v) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setTempFilters({...tempFilters, otcOnly: v});
                }}
                trackColor={{ false: '#E2E8F0', true: daisyTheme.colors.primary }}
                thumbColor={Platform.OS === 'ios' ? '#FFF' : tempFilters.otcOnly ? '#FFF' : '#F4F3F4'}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trusted Brands</Text>
            <View style={styles.brandsContainer}>
              {BRANDS.map((brand) => {
                const isSelected = tempFilters.brands?.includes(brand);
                return (
                  <TouchableOpacity 
                    key={brand}
                    onPress={() => toggleBrand(brand)}
                    activeOpacity={0.8}
                    style={[styles.brandChip, isSelected && styles.brandChipSelected]}
                  >
                    <Text style={[styles.brandText, isSelected && styles.brandTextSelected]}>
                      {brand}
                    </Text>
                    {isSelected && (
                      <Animated.View entering={FadeIn}>
                        <Check size={14} color="#FFF" strokeWidth={3} />
                      </Animated.View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Saving Tiers</Text>
            <View style={styles.discountContainer}>
              {[10, 20, 30, 50].map((d) => {
                const isSelected = tempFilters.minDiscount === d;
                return (
                  <TouchableOpacity 
                    key={d}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setTempFilters({...tempFilters, minDiscount: isSelected ? undefined : d});
                    }}
                    style={[
                      styles.discountChip, 
                      isSelected && styles.discountChipSelected
                    ]}
                  >
                    <Text style={[
                      styles.discountText, 
                      isSelected && styles.discountTextSelected
                    ]}>
                      {d}%+
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.clearBtn} 
            onPress={handleClear}
            activeOpacity={0.7}
          >
            <RotateCcw size={18} color="#94A3B8" />
            <Text style={styles.clearBtnText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.applyBtn} 
            onPress={handleApply}
            activeOpacity={0.9}
          >
            <Text style={styles.applyBtnText}>Apply Refinements</Text>
            <ChevronRight size={18} color="#FFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 99999,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(12, 45, 107, 0.4)',
  },
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: SCREEN_HEIGHT * 0.85,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  indicator: {
    width: 40,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: daisyTheme.fonts.heading,
    color: '#0C2D6B',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 16,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#0C2D6B',
  },
  rowSub: {
    fontSize: 13,
    fontFamily: daisyTheme.fonts.body,
    color: '#64748B',
    marginTop: 2,
  },
  brandsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    gap: 8,
  },
  brandChipSelected: {
    backgroundColor: daisyTheme.colors.primary,
    borderColor: daisyTheme.colors.primary,
  },
  brandText: {
    fontSize: 14,
    fontFamily: daisyTheme.fonts.bodySemiBold,
    color: '#64748B',
  },
  brandTextSelected: {
    color: '#FFF',
    fontFamily: daisyTheme.fonts.bodyBold,
  },
  discountContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  discountChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  discountChipSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: daisyTheme.colors.primary,
  },
  discountText: {
    fontSize: 15,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#64748B',
  },
  discountTextSelected: {
    color: daisyTheme.colors.primary,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFF',
  },
  clearBtn: {
    paddingHorizontal: 20,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    gap: 8,
  },
  clearBtnText: {
    fontSize: 15,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#94A3B8',
  },
  applyBtn: {
    flex: 1,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: daisyTheme.colors.primary,
    flexDirection: 'row',
    gap: 10,
    ...daisyTheme.shadow.button,
  },
  applyBtnText: {
    fontSize: 16,
    fontFamily: daisyTheme.fonts.bodyBold,
    color: '#FFF',
  },
});
