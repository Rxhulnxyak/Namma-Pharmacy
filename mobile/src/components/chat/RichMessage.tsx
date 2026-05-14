import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react-native';
import { MotiView } from 'moti';
import { useNavigation } from '@react-navigation/native';
import daisyTheme from '../../theme/daisyTheme';
import { MedicineCard } from '../shop/MedicineCard';
import { useGetProductByIdQuery } from '../../store/api/productsApi';

const { width } = Dimensions.get('window');

interface RichMessageProps {
  content: string;
}

export const RichMessage: React.FC<RichMessageProps> = ({ content }) => {
  const navigation = useNavigation<any>();

  // Parse markers like [PRODUCT_CARD:{"id":"..."}] or [ORDER_STATUS:{"id":"..."}]
  const markers = useMemo(() => {
    const found: any[] = [];
    const productRegex = /\[PRODUCT_CARD:(\{.*?\})\]/g;
    const orderRegex = /\[ORDER_STATUS:(\{.*?\})\]/g;
    const actionRegex = /\[ACTION:(\{.*?\})\]/g;

    let match;
    while ((match = productRegex.exec(content)) !== null) {
      try { found.push({ type: 'product', data: JSON.parse(match[1]) }); } catch {}
    }
    while ((match = orderRegex.exec(content)) !== null) {
      try { found.push({ type: 'order', data: JSON.parse(match[1]) }); } catch {}
    }
    while ((match = actionRegex.exec(content)) !== null) {
      try { found.push({ type: 'action', data: JSON.parse(match[1]) }); } catch {}
    }
    return found;
  }, [content]);

  // Clean text by removing markers
  const cleanText = useMemo(() => {
    return content
      .replace(/\[PRODUCT_CARD:\{.*?\}\]/g, '')
      .replace(/\[ORDER_STATUS:\{.*?\}\]/g, '')
      .replace(/\[ACTION:\{.*?\}\]/g, '')
      .trim();
  }, [content]);

  return (
    <View style={styles.container}>
      {cleanText ? (
        <Text style={styles.aiTxt}>
          {cleanText.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
            part.startsWith('**') && part.endsWith('**')
              ? <Text key={i} style={{ fontWeight: '800' }}>{part.slice(2, -2)}</Text>
              : <Text key={i}>{part}</Text>
          )}
        </Text>
      ) : null}

      {markers.map((marker, index) => {
        if (marker.type === 'product') {
          return <ProductRow key={index} id={marker.data.id} />;
        }
        if (marker.type === 'order') {
          return (
            <TouchableOpacity 
              key={index} 
              style={styles.orderCard}
              onPress={() => navigation.navigate('Orders', { orderId: marker.data.id })}
            >
              <View style={styles.orderIcon}>
                <Package size={20} color={daisyTheme.colors.primary} />
              </View>
              <View style={styles.orderInfo}>
                <Text style={styles.orderTitle}>Order #{marker.data.id.slice(-6).toUpperCase()}</Text>
                <Text style={styles.orderSub}>Tap to track live delivery</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          );
        }
        if (marker.type === 'action') {
          return (
            <TouchableOpacity 
              key={index} 
              style={styles.actionBtn}
              onPress={() => navigation.navigate(marker.data.route)}
            >
              <ShoppingBag size={16} color="#fff" />
              <Text style={styles.actionLabel}>{marker.data.label}</Text>
            </TouchableOpacity>
          );
        }
        return null;
      })}
    </View>
  );
};

const ProductRow = ({ id }: { id: string }) => {
  const navigation = useNavigation<any>();
  const { data: result, isLoading } = useGetProductByIdQuery(id);
  const product = result?.data;

  if (isLoading || !product) return null;

  return (
    <MotiView 
      from={{ opacity: 0, translateY: 10 }} 
      animate={{ opacity: 1, translateY: 0 }}
      style={styles.productWrapper}
    >
      <MedicineCard 
        product={product as any} 
        onPress={() => navigation.navigate('ProductDetails', { productId: id })}
      />
    </MotiView>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12 },
  aiTxt: {
    fontSize: 15,
    color: '#0F172A',
    lineHeight: 22,
    fontFamily: daisyTheme.fonts.body,
  },
  productWrapper: {
    marginTop: 8,
    alignItems: 'center',
    width: '100%',
  },
  orderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
    gap: 12,
  },
  orderIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderInfo: { flex: 1 },
  orderTitle: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 14, color: '#0F172A' },
  orderSub: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: '#64748B' },
  
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: daisyTheme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 8,
    marginTop: 4,
    ...daisyTheme.shadow.button,
  },
  actionLabel: { color: '#fff', fontFamily: daisyTheme.fonts.bodyBold, fontSize: 13 },
});
