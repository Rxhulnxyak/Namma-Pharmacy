import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ShoppingCart, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInUp, FadeOutDown, BounceIn } from 'react-native-reanimated';
import { MotiView } from 'moti';

interface CartFloatingBarProps {
  itemCount: number;
  totalAmount: number;
  onPress: () => void;
}

export const CartFloatingBar: React.FC<CartFloatingBarProps> = ({ 
  itemCount, 
  totalAmount, 
  onPress 
}) => {
  if (itemCount === 0) return null;

  return (
    <Animated.View 
      entering={FadeInUp} 
      exiting={FadeOutDown}
      style={styles.container}
    >
      <TouchableOpacity 
        style={styles.bar} 
        activeOpacity={0.9} 
        onPress={onPress}
      >
        <View style={styles.left}>
          <View style={styles.iconCircle}>
            <ShoppingCart size={20} color="#2196F3" />
            <MotiView 
              from={{ scale: 0.5 }} 
              animate={{ scale: 1 }} 
              key={itemCount}
              style={styles.badge}
            >
              <Text style={styles.badgeText}>{itemCount}</Text>
            </MotiView>
          </View>
          <View>
            <Text style={styles.itemsText}>{itemCount} {itemCount === 1 ? 'item' : 'items'} added</Text>
            <Text style={styles.priceText}>₹{totalAmount.toLocaleString('en-IN')}</Text>
          </View>
        </View>

        <View style={styles.right}>
          <Text style={styles.viewCart}>View Cart</Text>
          <ChevronRight size={18} color="white" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30, // Adjust based on TabBar height
    left: 16,
    right: 16,
    zIndex: 100,
  },
  bar: {
    backgroundColor: '#1565C0',
    borderRadius: 20,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 8,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF3D00',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '800',
  },
  itemsText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  priceText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  viewCart: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
});
