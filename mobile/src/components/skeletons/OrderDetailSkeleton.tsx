import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Skeleton } from '../ui/Skeleton';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

export const OrderDetailSkeleton = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Stat Area */}
      <View style={styles.header}>
        <Skeleton width={140} height={36} borderRadius={18} />
        <Skeleton width={220} height={18} borderRadius={6} style={{ marginTop: 12 }} />
        <Skeleton width="90%" height={14} borderRadius={4} style={{ marginTop: 8 }} />
      </View>

      {/* Main Status Progress Card */}
      <View style={styles.progressCard}>
        <Skeleton width="100%" height={120} borderRadius={24} />
      </View>

      {/* Delivery Info Section */}
      <View style={styles.section}>
        <Skeleton width={150} height={22} borderRadius={6} style={styles.sectionTitle} />
        <View style={styles.infoBox}>
          <Skeleton width="100%" height={80} borderRadius={20} />
        </View>
      </View>

      {/* Items List Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Skeleton width={100} height={22} borderRadius={6} />
          <Skeleton width={60} height={18} borderRadius={4} />
        </View>
        {[1, 2].map((i) => (
          <View key={i} style={styles.itemCard}>
            <Skeleton width={70} height={70} borderRadius={16} />
            <View style={styles.itemDetails}>
              <Skeleton width="80%" height={18} borderRadius={6} style={{ marginBottom: 8 }} />
              <Skeleton width="40%" height={14} borderRadius={4} />
            </View>
            <Skeleton width={60} height={20} borderRadius={6} />
          </View>
        ))}
      </View>

      {/* Payment Summary Section */}
      <View style={styles.section}>
        <Skeleton width={120} height={22} borderRadius={6} style={styles.sectionTitle} />
        <View style={styles.summaryBox}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.row}>
              <Skeleton width={80} height={14} borderRadius={4} />
              <Skeleton width={60} height={14} borderRadius={4} />
            </View>
          ))}
          <View style={[styles.divider, { marginVertical: 12 }]} />
          <View style={styles.row}>
            <Skeleton width={100} height={24} borderRadius={6} />
            <Skeleton width={80} height={24} borderRadius={6} />
          </View>
        </View>
      </View>

      {/* Footer Action */}
      <View style={styles.footer}>
        <Skeleton height={58} borderRadius={20} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: 20,
  },
  progressCard: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 12,
  },
  itemDetails: {
    flex: 1,
    marginHorizontal: 16,
  },
  summaryBox: {
    padding: 20,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
});
