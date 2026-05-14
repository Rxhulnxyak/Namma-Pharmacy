import React, { useState } from 'react';
import { View, Text, Dimensions, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { Image } from 'expo-image';
import { Maximize2, X } from 'lucide-react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface Props {
  images: Array<{ url: string }>;
}

export default function PrescriptionImageViewer({ images }: Props) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      } else if (scale.value > 4) {
        scale.value = withSpring(4);
        savedScale.value = 4;
      } else {
        savedScale.value = scale.value;
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value !== 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      } else {
        scale.value = withSpring(2);
        savedScale.value = 2;
      }
    });

  const composed = Gesture.Simultaneous(pinchGesture, doubleTapGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.imageSlide}>
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.imageWrapper, animatedStyle]}>
          <Image source={{ uri: item.url }} style={styles.image} contentFit="contain" />
        </Animated.View>
      </GestureDetector>
    </View>
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.mainBox}>
        {images?.length > 0 ? (
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveIndex(index);
            }}
            renderItem={renderItem}
            keyExtractor={(_, i) => i.toString()}
          />
        ) : (
          <View style={styles.noImageBox}>
            <Text style={styles.noImageText}>No image available</Text>
          </View>
        )}

        {images?.length > 1 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activeIndex + 1}/{images.length}</Text>
          </View>
        )}

        {images?.length > 0 && (
          <TouchableOpacity style={styles.zoomBtn} onPress={() => setIsFullscreen(true)}>
            <Maximize2 size={20} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={isFullscreen} transparent animationType="fade">
        <GestureHandlerRootView style={styles.fullScreenModal}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setIsFullscreen(false)}>
            <X size={24} color="#FFF" />
          </TouchableOpacity>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            initialScrollIndex={activeIndex}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            showsHorizontalScrollIndicator={false}
            renderItem={renderItem}
            keyExtractor={(_, i) => i.toString()}
          />
        </GestureHandlerRootView>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginBottom: 20 },
  mainBox: { 
    width: '100%', height: width * 1.1, backgroundColor: '#FFFFFF', 
    borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center'
  },
  imageSlide: { width: width - 40, height: '100%', justifyContent: 'center', alignItems: 'center' },
  imageWrapper: { width: '100%', height: '100%' },
  image: { width: '100%', height: '100%' },
  
  badge: {
    position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14
  },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  
  zoomBtn: {
    position: 'absolute', bottom: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.5)',
    width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center'
  },
  
  noImageBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  noImageText: { fontSize: 14, color: '#94A3B8' },

  fullScreenModal: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  closeBtn: {
    position: 'absolute', top: 50, right: 20, zIndex: 10,
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center'
  }
});
