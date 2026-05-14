import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { Skeleton } from 'moti/skeleton';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;

export const SkeletonCard = () => {
  return (
    <View style={styles.container}>
      <Skeleton colorMode="light" width={CARD_WIDTH} height={140} radius={14} />
      <View style={styles.info}>
        <Skeleton colorMode="light" width={CARD_WIDTH * 0.8} height={20} radius={4} />
        <View style={styles.spacer} />
        <Skeleton colorMode="light" width={CARD_WIDTH * 0.6} height={16} radius={4} />
        <View style={styles.bottom}>
          <Skeleton colorMode="light" width={CARD_WIDTH * 0.4} height={24} radius={4} />
          <Skeleton colorMode="light" width={38} height={38} radius={12} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
  },
  info: {
    marginTop: 10,
  },
  spacer: {
    height: 8,
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
});
