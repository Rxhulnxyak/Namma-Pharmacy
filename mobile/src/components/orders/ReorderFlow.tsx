import React from 'react';
import { Alert } from 'react-native';
import { useAppDispatch } from '../../store/hooks';
import { addToCart } from '../../store/slices/cartSlice';
import * as Haptics from 'expo-haptics';

export const useReorderFlow = () => {
  const dispatch = useAppDispatch();

  const handleReorder = async (reorderMutation: any, orderId: string, navigation: any) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await reorderMutation(orderId).unwrap();
      
      const { availableItems, unavailableItems } = result.data;

      if (availableItems.length === 0) {
        Alert.alert('Unavailable', 'None of the items from this order are currently available.');
        return;
      }

      // Add each available item to cart
      availableItems.forEach((item: any) => {
        dispatch(addToCart({
          medicineId: item.medicineId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.imageUrl,
          stock: item.stock,
          brand: '', // Optional
          genericName: '', // Optional
          mrp: item.price, // Fallback
          discount: 0,
          requiresPrescription: false, // Should be checked by backend or passed in result
        }));
      });

      if (unavailableItems.length > 0) {
        Alert.alert(
          'Items Added',
          `${availableItems.length} items added to cart. ${unavailableItems.length} items were unavailable and skipped.`,
          [{ text: 'Go to Cart', onPress: () => navigation.navigate('Shop') }, { text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Added to Cart',
          'All items from this order have been added to your cart.',
          [{ text: 'Go to Cart', onPress: () => navigation.navigate('Shop') }, { text: 'OK' }]
        );
      }
    } catch (err: any) {
      Alert.alert('Error', err?.data?.message || 'Failed to process reorder');
    }
  };

  return { handleReorder };
};
