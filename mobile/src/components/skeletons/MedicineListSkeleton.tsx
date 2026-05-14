import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Skeleton } from '../ui/Skeleton';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

export const MedicineListSkeleton = () => {
  return (
    <View style={styles.container}>
      {/* Search Bar Skeleton */}
      <View style={styles.searchWrapper}>
        <Skeleton height={56} borderRadius={20} />
      </View>

      {/* Stats Cards Skeleton */}
      <View style={styles.statsRow}>
        <Skeleton width={(width - 52) / 2} height={68} borderRadius={20} />
        <Skeleton width={(width - 52) / 2} height={68} borderRadius={20} />
      </View>

      {/* Sort Chips / Refine Skeleton */}
      <View style={styles.refineRow}>
        <Skeleton width={80} height={42} borderRadius={14} style={{ marginRight: 12 }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} width={100} height={42} borderRadius={14} style={styles.chip} />
          ))}
        </ScrollView>
      </View>

      {/* Categories Horizontal Scroll */}
      <View style={styles.categories}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} width={100} height={44} borderRadius={22} style={styles.pill} />
        ))}
      </View>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Skeleton width={120} height={20} borderRadius={6} />
        <Skeleton width={80} height={32} borderRadius={10} />
      </View>

      {/* Medicine Grid */}
      <View style={styles.grid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <View key={i} style={styles.gridCard}>
            <Skeleton height={140} borderRadius={22} style={styles.imagePlaceholder} />
            <Skeleton width="90%" height={18} borderRadius={6} style={styles.textLine} />
            <Skeleton width="60%" height={14} borderRadius={4} style={styles.textLine} />
            <View style={styles.footerRow}>
               <Skeleton width={70} height={24} borderRadius={6} />
               <Skeleton width={44} height={44} borderRadius={14} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  searchWrapper: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  refineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  chip: {
    marginRight: 10,
  },
  categories: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  pill: {
    marginRight: 10,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  grid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: (width - 56) / 2,
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  imagePlaceholder: {
    marginBottom: 14,
  },
  textLine: {
    marginBottom: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
});
