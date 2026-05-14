import React, { memo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { ShoppingCart, Star, Heart } from 'lucide-react-native';
import { MotiView } from 'moti';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface MedicineCardProps {
  product: any;
  onPress: () => void;
  onAdd: () => void;
  inCart?: boolean;
}

/**
 * Enterprise Performance Medicine Card
 * - React.memo for zero unnecessary re-renders
 * - expo-image for high-performance lazy loading
 * - Static height for layout optimization
 */
const MedicineCardComponent: React.FC<MedicineCardProps> = ({
  product,
  onPress,
  onAdd,
  inCart = false,
}) => {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      style={styles.card}
    >
      <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
        <Image
          source={product.image || 'https://via.placeholder.com/150'}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          style={styles.image}
        />
        
        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.brand} numberOfLines={1}>{product.brand || product.manufacturer}</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.mrp > product.price && (
              <Text style={styles.mrp}>₹{product.mrp}</Text>
            )}
          </View>

          <View style={styles.footer}>
            <View style={styles.rating}>
              <Star size={12} color="#FBBF24" fill="#FBBF24" />
              <Text style={styles.ratingText}>{product.rating || '4.5'}</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.addButton, inCart && styles.inCartButton]} 
              onPress={onAdd}
            >
              <ShoppingCart size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </MotiView>
  );
};

// Optimized comparison
export const MedicineCard = memo(MedicineCardComponent, (prev, next) => {
  return (
    prev.product._id === next.product._id &&
    prev.inCart === next.inCart &&
    prev.product.stock === next.product.stock
  );
});

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  brand: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: '#10B981',
  },
  mrp: {
    fontSize: 12,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  addButton: {
    backgroundColor: '#10B981',
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inCartButton: {
    backgroundColor: '#F59E0B',
  },
});
