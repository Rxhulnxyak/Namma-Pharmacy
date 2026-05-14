import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Skeleton } from '../ui/Skeleton';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

export const PrescriptionSkeleton = () => {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Upload/Scan Area */}
      <View style={styles.header}>
        <Skeleton height={240} borderRadius={28} />
      </View>

      {/* Main Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.row}>
          <Skeleton width={120} height={24} borderRadius={8} />
          <Skeleton width={80} height={24} borderRadius={12} />
        </View>
        <Skeleton width="100%" height={16} borderRadius={6} style={{ marginTop: 12 }} />
        <Skeleton width="60%" height={14} borderRadius={4} style={{ marginTop: 8 }} />
      </View>

      {/* Timeline Section */}
      <View style={styles.section}>
        <Skeleton width={180} height={22} borderRadius={8} style={styles.sectionTitle} />
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.timelineItem}>
            <View style={styles.timelineLeft}>
              <Skeleton width={20} height={20} borderRadius={10} />
              {i < 3 && <View style={styles.line} />}
            </View>
            <View style={styles.timelineContent}>
              <Skeleton width="40%" height={18} borderRadius={6} style={{ marginBottom: 8 }} />
              <Skeleton width="85%" height={14} borderRadius={4} />
            </View>
          </View>
        ))}
      </View>

      {/* Notes / Transcription area */}
      <View style={styles.section}>
        <Skeleton width={140} height={22} borderRadius={8} style={styles.sectionTitle} />
        <Skeleton height={120} borderRadius={24} />
      </View>

      {/* Footer / AI Bot CTA */}
      <View style={styles.footer}>
        <Skeleton height={64} borderRadius={20} />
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
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: 24,
  },
  infoCard: {
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 32,
    ...daisyTheme.shadow.card,
    shadowOpacity: 0.05,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    minHeight: 80,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 20,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 16,
    paddingBottom: 24,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
});
