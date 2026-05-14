import React from 'react';
import { FlatList, FlatListProps, StyleSheet, ActivityIndicator, View } from 'react-native';

interface PerformanceFlatListProps<T> extends FlatListProps<T> {
  itemHeight?: number;
  isLoadingNextPage?: boolean;
}

/**
 * Enterprise Optimized FlatList Wrapper
 * - Uses all performance best-practices
 * - Optional getItemLayout for scrolling speed
 * - Standardized footer spinner
 */
export function PerformanceFlatList<T>({
  itemHeight,
  isLoadingNextPage,
  ListFooterComponent,
  ...props
}: PerformanceFlatListProps<T>) {
  const getItemLayout = itemHeight
    ? (data: any, index: number) => ({
        length: itemHeight,
        offset: itemHeight * index,
        index,
      })
    : undefined;

  const renderFooter = () => {
    if (isLoadingNextPage) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator color="#10B981" />
        </View>
      );
    }
    return ListFooterComponent as any;
  };

  return (
    <FlatList
      {...props}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      windowSize={10}
      initialNumToRender={8}
      onEndReachedThreshold={0.5}
      getItemLayout={getItemLayout}
      ListFooterComponent={renderFooter()}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
