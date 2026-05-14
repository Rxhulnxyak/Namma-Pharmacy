import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  FlatList,
  RefreshControl,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { LayoutGrid, List, Bell, ShoppingCart, MapPin, Search as SearchIcon, Filter, ArrowUpDown } from 'lucide-react-native';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MotiView } from 'moti';

// Store & API
import { RootState } from '../../store';
import { 
  useGetProductsQuery, 
  useGetCategoriesQuery 
} from '../../store/api/productsApi';
import { 
  useAddToCartMutation, 
  useUpdateCartItemMutation, 
  useRemoveFromCartMutation 
} from '../../store/api/cartApi';
import { useToggleWishlistMutation } from '../../store/api/wishlistApi';
import { toggleWishlist } from '../../store/slices/wishlistSlice';
import { selectCartCount, selectCartTotal } from '../../store/slices/cartSlice';

// Components
import { SearchBar } from '../../components/shop/SearchBar';
import { CategoryTabs } from '../../components/shop/CategoryTabs';
import { PromoBanner } from '../../components/shop/PromoBanner';
import { SortChips } from '../../components/shop/SortChips';
import { FilterSheet } from '../../components/shop/FilterSheet';
import { MedicineCard } from '../../components/shop/MedicineCard';
import { MedicineListCard } from '../../components/shop/MedicineListCard';
import { FloatingCartBar } from '../../components/ui/FloatingCartBar';
import { MedicineListSkeleton } from '../../components/skeletons/MedicineListSkeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { useLoadingState } from '../../hooks/useLoadingState';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

// ✅ OPTIMIZATION 1: Memoised Header Component (preventing re-renders of heavy cards)
const ShopHeader = React.memo(({ productsCount, selectedCategory, viewMode, setViewMode, sortBy, setSortBy, setShowFilters, filters, categories }: any) => {
  const activeFiltersCount = 
    (filters.inStockOnly ? 1 : 0) + 
    (filters.otcOnly ? 1 : 0) + 
    (filters.brands.length > 0 ? 1 : 0) + 
    (filters.minDiscount > 0 ? 1 : 0);

  return (
    <View style={styles.headerContent}>
      <PromoBanner />
      
      <View style={styles.statsRow}>
        <MotiView 
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 100 }}
          style={styles.statCard}
        >
          <View style={[styles.statIcon, { backgroundColor: daisyTheme.colors.paleBlue }]}>
            <Text style={{ fontSize: 16 }}>🚀</Text>
          </View>
          <View>
            <Text style={styles.statTitle}>Express</Text>
            <Text style={styles.statSub}>30 min delivery</Text>
          </View>
        </MotiView>
        <MotiView 
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 200 }}
          style={styles.statCard}
        >
          <View style={[styles.statIcon, { backgroundColor: '#E8F5E9' }]}>
            <Text style={{ fontSize: 16 }}>✅</Text>
          </View>
          <View>
            <Text style={styles.statTitle}>Genuine</Text>
            <Text style={styles.statSub}>100% authentic</Text>
          </View>
        </MotiView>
      </View>

      <SortChips 
        selectedSort={sortBy}
        onSortChange={setSortBy}
        onFilterPress={() => setShowFilters(true)}
        activeFiltersCount={activeFiltersCount}
      />

      <CategoryTabs 
        categories={categories}
        selectedCategory={selectedCategory}
        onSelect={(cat) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            //@ts-ignore - parent handles state
            selectedCategory !== cat && setViewMode('grid'); // Reset to grid on cat change
        }}
      />

      <View style={styles.resultsHeader}>
        <View style={styles.resultsLeft}>
          <Text style={styles.resultsCount}>
            {productsCount} Products
          </Text>
          <View style={styles.dot} />
          <Text style={styles.selectedCatText}>{selectedCategory}</Text>
        </View>
        <View style={styles.viewToggles}>
          <TouchableOpacity 
            onPress={() => setViewMode('grid')}
            style={[styles.toggleBtn, viewMode === 'grid' && styles.toggleBtnActive]}
          >
            <LayoutGrid size={16} color={viewMode === 'grid' ? 'white' : '#94A3B8'} />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setViewMode('list')}
            style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]}
          >
            <List size={16} color={viewMode === 'list' ? 'white' : '#94A3B8'} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

const ShopScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  // Local State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState(['Paracetamol', 'Vitamin D', 'BP Medicines']);
  const [filters, setFilters] = useState({
    inStockOnly: false,
    otcOnly: false,
    brands: [],
    minDiscount: 0,
  });

  // Global State
  const cartItems = useAppSelector((state) => state.cart.items);
  const wishlistItems = useAppSelector((state) => state.wishlist.items);
  const cartCount = useAppSelector(selectCartCount);
  
  // ✅ OPTIMIZATION 2: O(1) Lookups for Cart & Wishlist
  const cartLookup = useMemo(() => {
    const map = new Map();
    cartItems.forEach(item => map.set(item.medicineId, item.quantity));
    return map;
  }, [cartItems]);

  const wishlistSet = useMemo(() => new Set(wishlistItems), [wishlistItems]);

  // API Calls
  const { 
    data: productsData, 
    isLoading: isApiLoading, 
    isFetching, 
    isError,
    error,
    refetch 
  } = useGetProductsQuery({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    search: debouncedSearch || undefined,
    sortBy: sortBy,
    inStock: filters.inStockOnly || undefined,
    otcOnly: filters.otcOnly || undefined,
    brands: filters.brands.length > 0 ? filters.brands.join(',') : undefined,
    minDiscount: filters.minDiscount || undefined,
    page: 1,
  });

  const { data: categoriesData } = useGetCategoriesQuery();
  const { showSkeleton } = useLoadingState(isApiLoading, !!productsData?.data?.length);

  const [addToCart] = useAddToCartMutation();
  const [updateCart] = useUpdateCartItemMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [toggleWishlistApi] = useToggleWishlistMutation();

  // Handlers
  const handleAddToCart = useCallback((product: any) => {
    addToCart({ medicineId: product._id, quantity: 1 });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [addToCart]);

  const handleIncrement = useCallback((product: any, currentQty: number) => {
    updateCart({ medicineId: product._id, quantity: currentQty + 1 });
  }, [updateCart]);

  const handleDecrement = useCallback((product: any, currentQty: number) => {
    if (currentQty === 1) {
      removeFromCart(product._id);
    } else {
      updateCart({ medicineId: product._id, quantity: currentQty - 1 });
    }
  }, [updateCart, removeFromCart]);

  const handleToggleWishlist = useCallback((product: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(toggleWishlist({
        medicineId: product._id,
        name: product.name,
        genericName: product.genericName,
        brand: product.brand,
        image: product.image || product.images?.[0]?.url || '',
        price: product.price,
        mrp: product.mrp,
        discount: product.discount,
        quantity: 1,
        stock: product.stock,
        requiresPrescription: product.requiresPrescription,
    }));
    toggleWishlistApi({ medicineId: product._id });
  }, [dispatch, toggleWishlistApi]);

  const categories = useMemo(() => {
    const defaultCats = [
      { name: 'All', icon: '💊' },
      { name: 'Tablets', icon: '💊' },
      { name: 'Syrups', icon: '🧴' },
      { name: 'Vitamins', icon: '🌿' },
      { name: 'Devices', icon: '🩺' },
      { name: 'Skincare', icon: '✨' },
    ];
    if (categoriesData?.data) {
      return [
        { name: 'All', icon: '💊' },
        ...categoriesData.data.map(c => ({
          name: c.label,
          icon: c.emoji
        }))
      ];
    }
    return defaultCats;
  }, [categoriesData]);

  const headerComponent = useMemo(() => (
    <ShopHeader 
      productsCount={productsData?.data?.length || 0}
      selectedCategory={selectedCategory}
      viewMode={viewMode}
      setViewMode={setViewMode}
      sortBy={sortBy}
      setSortBy={setSortBy}
      setShowFilters={setShowFilters}
      filters={filters}
      categories={categories}
    />
  ), [productsData?.data?.length, selectedCategory, viewMode, sortBy, filters, categories]);

  // ✅ OPTIMIZATION 3: Memoised renderItem — uses O(1) lookups
  const renderItem = useCallback(({ item }: { item: any, index: number }) => {
    const qty = cartLookup.get(item._id) || 0;
    const isWish = wishlistSet.has(item._id);

    return (
      <View>
        {viewMode === 'grid' ? (
          <MedicineCard 
            product={item}
            onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
          />
        ) : (
          <MedicineListCard 
            product={item}
            onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
            onAddToCart={() => handleAddToCart(item)}
            onIncrement={() => handleIncrement(item, qty)}
            onDecrement={() => handleDecrement(item, qty)}
            quantity={qty}
            isWishlisted={isWish}
            onToggleWishlist={() => handleToggleWishlist(item)}
          />
        )}
      </View>
    );
  }, [cartLookup, wishlistSet, viewMode, navigation, handleAddToCart, handleIncrement, handleDecrement, handleToggleWishlist]);

  const keyExtractor = useCallback((item: any) => item._id, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.userInfo}>
          <View style={styles.locBadge}>
            <MapPin size={12} color={daisyTheme.colors.primary} />
            <Text style={styles.locText}>Bengaluru, KA</Text>
          </View>
          <Text style={styles.screenTitle}>Nexus Shop</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Bell size={20} color="#0C2D6B" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerBtn} 
            onPress={() => navigation.navigate('Cart')}
          >
            <ShoppingCart size={20} color="#0C2D6B" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar Integration */}
      <View style={styles.searchWrapper}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSearch={(text) => {
              if (text && !recentSearches.includes(text)) {
                  setRecentSearches([text, ...recentSearches.slice(0, 4)]);
              }
              setDebouncedSearch(text);
          }}
          recentSearches={recentSearches}
          onRemoveRecent={(text) => setRecentSearches(recentSearches.filter(t => t !== text))}
        />
      </View>

      {showSkeleton ? (
        <MedicineListSkeleton />
      ) : isError ? (
        <ErrorState 
          type={(error as any)?.status === 'FETCH_ERROR' ? 'network' : 'server'} 
          onRetry={refetch} 
        />
      ) : (
        <FlashList
          data={productsData?.data || []}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode}
          ListHeaderComponent={headerComponent}
          contentContainerStyle={styles.listPadding}
          showsVerticalScrollIndicator={false}
          estimatedItemSize={250}
          initialNumToRender={8}
          windowSize={5}
          refreshControl={
            <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={daisyTheme.colors.primary} />
          }
          ListEmptyComponent={
            <ErrorState 
              type="empty" 
              message="No medicines found. Try different filters."
              onRetry={() => {
                setFilters({ inStockOnly: false, otcOnly: false, brands: [], minDiscount: 0 });
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            />
          }
        />
      )}

      <FloatingCartBar />

      <FilterSheet 
        isVisible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApply={setFilters}
        onClear={() => setFilters({ inStockOnly: false, otcOnly: false, brands: [], minDiscount: 0 })}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  topBar: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#FFFFFF'
  },
  userInfo: { gap: 2 },
  locBadge: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, 
    backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start'
  },
  locText: { fontSize: 10, color: '#64748B', fontFamily: daisyTheme.fonts.bodyBold },
  screenTitle: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  headerActions: { flexDirection: 'row', gap: 12 },
  headerBtn: { 
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#F8FAFC', 
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1F5F9' 
  },
  cartBadge: { 
    position: 'absolute', top: 8, right: 8, minWidth: 18, height: 18, 
    borderRadius: 9, backgroundColor: daisyTheme.colors.primary, 
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFFFFF' 
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 9, fontFamily: daisyTheme.fonts.bodyBold },
  searchWrapper: { paddingHorizontal: 20, marginBottom: 8 },
  headerContent: { backgroundColor: '#FFFFFF' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginTop: 12, marginBottom: 20 },
  statCard: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14, 
    backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9', gap: 12,
    ...daisyTheme.shadow.card, shadowOpacity: 0.03
  },
  statIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statTitle: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  statSub: { fontSize: 10, color: '#64748B', fontFamily: daisyTheme.fonts.body },
  resultsHeader: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#F8FAFC' 
  },
  resultsLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultsCount: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1' },
  selectedCatText: { fontSize: 13, color: '#64748B', fontFamily: daisyTheme.fonts.bodyMedium },
  viewToggles: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 10, padding: 3 },
  toggleBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  toggleBtnActive: { backgroundColor: daisyTheme.colors.primary, elevation: 2, shadowColor: daisyTheme.colors.primary, shadowOpacity: 0.3 },
  listPadding: { paddingBottom: 150, paddingHorizontal: 16 },
  gridGap: { justifyContent: 'space-between' }
});

export default React.memo(ShopScreen);
