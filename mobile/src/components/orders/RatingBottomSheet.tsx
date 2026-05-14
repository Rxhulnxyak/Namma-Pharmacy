import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Star, X } from 'lucide-react-native';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import daisyTheme from '../../theme/daisyTheme';

interface RatingBottomSheetProps {
  orderId: string;
  onClose: () => void;
  onSubmit: (stars: number, review: string) => Promise<void>;
  isLoading: boolean;
}

export default function RatingBottomSheet({ orderId, onClose, onSubmit, isLoading }: RatingBottomSheetProps) {
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');

  const handleStarPress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStars(index + 1);
  };

  const handleSubmit = () => {
    if (stars === 0) return;
    onSubmit(stars, review);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rate Your Order</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <X size={24} color="#64748B" />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>How was your experience with order #{orderId.slice(-8).toUpperCase()}?</Text>

      <View style={styles.starsRow}>
        {[0, 1, 2, 3, 4].map((i) => (
          <TouchableOpacity key={i} onPress={() => handleStarPress(i)}>
            <MotiView
              animate={{
                scale: stars > i ? 1.2 : 1,
                rotate: stars > i ? '12deg' : '0deg',
              }}
              transition={{ type: 'spring', damping: 10 }}
            >
              <Star
                size={40}
                fill={stars > i ? '#F59E0B' : 'transparent'}
                color={stars > i ? '#F59E0B' : '#CBD5E1'}
                strokeWidth={1.5}
              />
            </MotiView>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Write a review (optional)"
        placeholderTextColor="#94A3B8"
        multiline
        numberOfLines={4}
        value={review}
        onChangeText={setReview}
      />

      <TouchableOpacity
        style={[styles.submitBtn, stars === 0 && styles.disabledBtn]}
        disabled={stars === 0 || isLoading}
        onPress={handleSubmit}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>Submit Review</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  closeBtn: { padding: 4 },
  subtitle: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginBottom: 24 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 32 },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    padding: 16,
    height: 120,
    fontFamily: daisyTheme.fonts.body,
    fontSize: 15,
    color: '#0C2D6B',
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 24,
  },
  submitBtn: {
    backgroundColor: daisyTheme.colors.primary,
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...daisyTheme.shadow.button,
  },
  disabledBtn: { opacity: 0.5 },
  submitText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFFFFF' },
});
