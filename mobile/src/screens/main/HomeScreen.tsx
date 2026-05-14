import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Dimensions,
  FlatList,
  Platform,
  StatusBar
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Bell, 
  ChevronRight,
  Scan,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Heart,
  Pill,
  Baby,
  User as UserIcon,
  Mic,
  Camera,
  Package,
  ShoppingCart,
  Clock,
  Tag,
  MapPin,
  Lightbulb,
  BookOpen
} from 'lucide-react-native';
import { MotiView, MotiText } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import daisyTheme from '../../theme/daisyTheme';
import { useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';

const { width } = Dimensions.get('window');

import { MedicineCard } from '../../components/shop/MedicineCard';
import NotificationBadge from '../../components/ui/NotificationBadge';

const CATEGORIES = [
  { id: 1, name: 'Medicines', icon: Pill, color: '#1565C0' },
  { id: 2, name: 'Wellness', icon: Heart, color: '#0288D1' },
  { id: 3, name: 'Skin Care', icon: Sparkles, color: '#03A9F4' },
  { id: 4, name: 'Baby Care', icon: Baby, color: '#4FC3F7' },
];

const QUICK_ACTIONS = [
  { id: 1, label: 'Upload Rx', icon: Camera, color: '#E3F2FD', textColor: '#1565C0', route: 'UploadPrescription' },
  { id: 2, label: 'Order Again', icon: Package, color: '#F0FDF4', textColor: '#166534', route: 'Orders' },
  { id: 3, label: 'View Cart', icon: ShoppingCart, color: '#FEFCE8', textColor: '#854D0E', route: 'Cart' },
  { id: 4, label: 'Track Order', icon: MapPin, color: '#FFF1F2', textColor: '#9F1239', route: 'Orders' },
];

const OFFERS = [
  { id: 1, title: 'Flat 20% OFF', sub: 'On all medicines', icon: Tag, color: '#1565C0' },
  { id: 2, title: 'Free Delivery', sub: 'On your first order', icon: ShoppingBag, color: '#2E7D32' },
  { id: 3, title: 'Extra 10% OFF', sub: 'Using Nexus Wallet', icon: Heart, color: '#C62828' },
];

const REMINDERS = [
  { id: 1, title: 'Take Paracetamol', time: '2:00 PM', type: 'Medicine' },
  { id: 2, title: 'Refill Alert', info: 'Medicine finishes in 2 days', type: 'Refill' },
];

const PHARMACIES = [
  { id: 1, name: 'Nexus Care - Indiranagar', distance: '1.2 km', status: 'Open', color: '#2E7D32' },
  { id: 2, name: 'Apollo Pharmacy', distance: '2.5 km', status: 'Closed', color: '#C62828' },
];

const HEALTH_TIPS = [
  { id: 1, title: 'Safe Paracetamol Use', desc: 'Dosage & frequency guide', icon: Pill, color: '#EFF6FF' },
  { id: 2, title: 'Cold & Fever Remedies', desc: 'Natural ways to recover', icon: Lightbulb, color: '#FFF7ED' },
  { id: 3, title: 'Vitamin D Benefits', desc: 'Why you need sunlight', icon: Sparkles, color: '#F0FDF4' },
];

const ACTIVE_ORDER: any = null;

const PRODUCTS = [
  { _id: '67a3b4c5d6e7f8a9b0c1d101', name: 'Paracetamol 500mg', price: 45, mrp: 60, discount: 25, rating: 4.8, reviewCount: 150, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=200', genericName: 'Analgesic', brand: 'Nexus', stock: 50, requiresPrescription: false, isOTC: true },
  { _id: '67a3b4c5d6e7f8a9b0c1d102', name: 'Vitamin C 1000mg', price: 350, mrp: 450, discount: 22, rating: 4.9, reviewCount: 230, image: 'https://images.unsplash.com/photo-1616671285410-090635460bc7?auto=format&fit=crop&q=80&w=200', genericName: 'Supplement', brand: 'Nexus', stock: 30, requiresPrescription: false, isOTC: true },
  { _id: '67a3b4c5d6e7f8a9b0c1d103', name: 'Amoxicillin 250mg', price: 120, mrp: 180, discount: 33, rating: 4.7, reviewCount: 85, image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=200', genericName: 'Antibiotic', brand: 'Nexus', stock: 15, requiresPrescription: true, isOTC: false },
  { _id: '67a3b4c5d6e7f8a9b0c1d104', name: 'Cerave Moisturizer', price: 590, mrp: 750, discount: 21, rating: 4.9, reviewCount: 420, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=200', genericName: 'Dermatological', brand: 'Cerave', stock: 10, requiresPrescription: false, isOTC: true },
];

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const user = useAppSelector(state => state.auth.user);

  const userName = user?.name || 'Customer';
  const userAvatar = (user as any)?.avatar?.url || (user as any)?.avatar;

  const renderProduct = React.useCallback(({ item }: { item: any }) => (
    <View style={styles.trendingCardWrapper}>
      <MedicineCard 
        product={item} 
        onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
      />
    </View>
  ), [navigation]);

  return (
    <SafeAreaView style={[styles.container, { flex: 1, backgroundColor: '#FFFFFF' }]} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 130 }} 
      >
        
        {/* 1. Header Section */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <MotiView
              from={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={styles.avatarContainer}
            >
              {userAvatar ? (
                <Image 
                  source={{ uri: userAvatar }} 
                  style={styles.avatar} 
                  cachePolicy="disk"
                  transition={200}
                />
              ) : (
                <View style={[styles.avatarInitials, { backgroundColor: daisyTheme.colors.paleBlue }]}>
                  <Text style={styles.initialsText}>{userName.charAt(0).toUpperCase()}</Text>
                </View>
              )}
            </MotiView>
            <View>
              <MotiText 
                from={{ opacity: 0, translateX: -10 }}
                animate={{ opacity: 1, translateX: 0 }}
                style={styles.welcomeText}
              >
                Hi, {userName.split(' ')[0]}
              </MotiText>
              <Text style={styles.subtitle}>Your health, our priority</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.notificationBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell size={22} color={daisyTheme.colors.primary} />
            <NotificationBadge size={16} />
          </TouchableOpacity>
        </View>

        {/* 2. Smart Search Bar */}
        <View style={styles.searchBar}>
          <Search size={20} color="#94A3B8" />
          <TextInput 
            placeholder="Search medicines, health products..." 
            style={styles.searchInput}
            placeholderTextColor="#94A3B8"
          />
          <View style={styles.searchActions}>
            <TouchableOpacity style={styles.searchActionBtn}>
              <Mic size={20} color={daisyTheme.colors.primary} />
            </TouchableOpacity>
            <View style={styles.searchDivider} />
            <TouchableOpacity style={styles.searchActionBtn} onPress={() => navigation.navigate('UploadPrescription')}>
              <Camera size={20} color={daisyTheme.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Quick Actions Section */}
        <View style={styles.quickActionsSection}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={QUICK_ACTIONS}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.quickActionList}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[styles.quickActionCard, { backgroundColor: item.color }]}
                onPress={() => navigation.navigate(item.route)}
              >
                <item.icon size={22} color={item.textColor} />
                <Text style={[styles.quickActionLabel, { color: item.textColor }]}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* 4. Featured Banner Section */}
        <View style={styles.premiumCard}>
          <TouchableOpacity
            onPress={() => navigation.navigate('UploadPrescription')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[daisyTheme.colors.primary, '#1976D2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              <View style={styles.cardContent}>
                <View style={styles.cardText}>
                  <View style={styles.aiBadge}>
                    <Sparkles size={12} color="#FFFFFF" />
                    <Text style={styles.aiBadgeText}>AI POWERED</Text>
                  </View>
                  <Text style={styles.cardTitle}>Smart Prescription</Text>
                  <Text style={styles.cardSub}>Upload & get instant medicine insights</Text>
                  <View style={styles.btnAction}>
                    <Text style={styles.btnActionText}>Scan Now</Text>
                    <ChevronRight size={16} color={daisyTheme.colors.primary} />
                  </View>
                </View>
                <View style={styles.cardIllustration}>
                  <Scan size={50} color="#FFFFFF" strokeWidth={1.5} />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* 5. Health Reminder Section */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Health Reminders</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Set Reminder</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.remindersWrapper}>
            {REMINDERS.map(rem => (
              <MotiView 
                key={rem.id}
                from={{ opacity: 0, translateX: 10 }}
                animate={{ opacity: 1, translateX: 0 }}
                style={styles.reminderCard}
              >
                <View style={[styles.reminderIcon, { backgroundColor: rem.type === 'Medicine' ? '#EFF6FF' : '#FEF2F2' }]}>
                  {rem.type === 'Medicine' ? <Clock size={20} color="#1D4ED8" /> : <Package size={20} color="#B91C1C" />}
                </View>
                <View style={styles.reminderInfo}>
                  <Text style={styles.reminderTitle}>{rem.title}</Text>
                  <Text style={styles.reminderSub}>{rem.type === 'Medicine' ? `Scheduled at ${rem.time}` : rem.info}</Text>
                </View>
              </MotiView>
            ))}
          </View>
        </View>

        {/* 6. Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Shop')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity key={cat.id} style={styles.categoryCard}>
                <View style={[styles.iconBg, { backgroundColor: cat.color + '15' }]}>
                  <cat.icon size={24} color={cat.color} />
                </View>
                <Text style={styles.categoryLabel}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 7. Offers & Discounts Carousel */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Special Offers</Text>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={OFFERS}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.offersList}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.offerCard, { backgroundColor: item.color }]}>
                <LinearGradient
                  colors={[item.color, item.color + 'CC']}
                  style={styles.offerGradient}
                >
                  <View style={styles.offerContent}>
                    <item.icon size={30} color="#FFFFFF" opacity={0.8} />
                    <View>
                      <Text style={styles.offerTitle}>{item.title}</Text>
                      <Text style={styles.offerSub}>{item.sub}</Text>
                    </View>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* 8. Trending Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Shop')}>
              <Text style={styles.seeAll}>Explore Shop</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={PRODUCTS}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.trendingList}
            renderItem={renderProduct}
          />
        </View>

        {/* 9. Nearby Pharmacy Section */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Nearby Pharmacies</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.pharmacyWrapper}>
            {PHARMACIES.map(shop => (
              <View key={shop.id} style={styles.pharmacyCard}>
                <View style={styles.pharmacyIcon}>
                  <MapPin size={22} color={daisyTheme.colors.primary} />
                </View>
                <View style={styles.pharmacyInfo}>
                  <Text style={styles.pharmacyName}>{shop.name}</Text>
                  <View style={styles.pharmacyMeta}>
                    <Text style={styles.pharmacyDist}>{shop.distance}</Text>
                    <View style={styles.metaDot} />
                    <Text style={[styles.pharmacyStatus, { color: shop.color }]}>{shop.status}</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.directionBtn}>
                  <ChevronRight size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* 10. Order Tracking Widget (Conditional) */}
        {ACTIVE_ORDER && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Active Order</Text>
            </View>
            <MotiView 
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={styles.trackingCard}
            >
              <LinearGradient
                colors={['#1D4ED8', '#1565C0']}
                style={styles.trackingGradient}
              >
                <View style={styles.trackingHeader}>
                  <View style={styles.trackingIcon}>
                    <Package size={22} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.trackingStatus}>{ACTIVE_ORDER.status}</Text>
                    <Text style={styles.trackingInfo}>{ACTIVE_ORDER.itemCount} items · arriving soon</Text>
                  </View>
                  <TouchableOpacity style={styles.trackBtn} onPress={() => navigation.navigate('Orders')}>
                    <Text style={styles.trackBtnText}>Track</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <MotiView 
                      from={{ width: '0%' }}
                      animate={{ width: `${ACTIVE_ORDER.progress * 100}%` }}
                      transition={{ type: 'timing', duration: 1000 }}
                      style={styles.progressFill}
                    />
                  </View>
                </View>
              </LinearGradient>
            </MotiView>
          </View>
        )}

        {/* 11. Health Tips Section */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Daily Health Tips</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>More</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={HEALTH_TIPS}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.tipsList}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.tipCard, { backgroundColor: item.color }]}>
                <View style={styles.tipHeader}>
                  <View style={styles.tipIconBox}>
                    <item.icon size={18} color={daisyTheme.colors.primary} />
                  </View>
                  <Text style={styles.tipTitle}>{item.title}</Text>
                </View>
                <Text style={styles.tipDesc}>{item.desc}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 40 },
  
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20 
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarContainer: { 
    width: 44, height: 44, borderRadius: 22, overflow: 'hidden', 
    borderWidth: 1.5, borderColor: '#F1F5F9', backgroundColor: '#F8FAFC'
  },
  avatar: { width: '100%', height: '100%' },
  avatarInitials: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  initialsText: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 16, color: daisyTheme.colors.primary },
  welcomeText: { fontFamily: daisyTheme.fonts.heading, fontSize: 18, color: '#0C2D6B' },
  subtitle: { fontFamily: daisyTheme.fonts.body, fontSize: 13, color: '#64748B', marginTop: -2 },
  notificationBtn: { 
    width: 40, height: 40, borderRadius: 12, backgroundColor: '#F8FAFC', 
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1F5F9' 
  },
  badge: { 
    position: 'absolute', top: 10, right: 10, width: 7, height: 7, 
    borderRadius: 3.5, backgroundColor: daisyTheme.colors.error, borderWidth: 1.5, borderColor: '#FFFFFF' 
  },

  searchBar: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', 
    marginHorizontal: 20, paddingHorizontal: 16, height: 52, borderRadius: 16, marginBottom: 20,
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  searchInput: { flex: 1, marginLeft: 10, fontFamily: daisyTheme.fonts.body, fontSize: 14, color: '#0C2D6B' },
  searchActions: { flexDirection: 'row', alignItems: 'center' },
  searchActionBtn: { padding: 4 },
  searchDivider: { width: 1, height: 20, backgroundColor: '#E2E8F0', marginHorizontal: 8 },

  quickActionsSection: { marginBottom: 24 },
  quickActionList: { paddingHorizontal: 16, gap: 12 },
  quickActionCard: { 
    paddingHorizontal: 14, 
    paddingVertical: 12, 
    borderRadius: 16, 
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    minWidth: 120,
    ...daisyTheme.shadow.card
  },
  quickActionLabel: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 13 },

  premiumCard: { marginHorizontal: 20, borderRadius: 24, overflow: 'hidden', ...daisyTheme.shadow.card },
  cardGradient: { padding: 20 },
  cardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardText: { flex: 1, gap: 2 },
  aiBadge: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', 
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 4
  },
  aiBadgeText: { color: '#FFFFFF', fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, letterSpacing: 0.5 },
  cardTitle: { fontFamily: daisyTheme.fonts.heading, fontSize: 20, color: '#FFFFFF' },
  cardSub: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 8 },
  btnAction: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFF', 
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start' 
  },
  btnActionText: { color: daisyTheme.colors.primary, fontFamily: daisyTheme.fonts.bodyBold, fontSize: 12 },
  cardIllustration: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },

  section: { marginTop: 28, paddingHorizontal: 20 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontFamily: daisyTheme.fonts.heading, fontSize: 17, color: '#0C2D6B' },
  seeAll: { fontFamily: daisyTheme.fonts.bodySemiBold, fontSize: 13, color: daisyTheme.colors.primary },
  categoryGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  categoryCard: { alignItems: 'center', gap: 6 },
  iconBg: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  categoryLabel: { fontFamily: daisyTheme.fonts.bodyMedium, fontSize: 12, color: '#475569' },

  remindersWrapper: { gap: 12 },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 12,
    ...daisyTheme.shadow.card
  },
  reminderIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  reminderInfo: { flex: 1 },
  reminderTitle: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 14, color: '#0C2D6B' },
  reminderSub: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: '#64748B' },

  offersList: { paddingHorizontal: 16, gap: 12 },
  offerCard: { width: width * 0.7, borderRadius: 20, overflow: 'hidden' },
  offerGradient: { padding: 20 },
  offerContent: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  offerTitle: { fontFamily: daisyTheme.fonts.heading, fontSize: 18, color: '#FFFFFF' },
  offerSub: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.9)' },

  trendingList: { paddingHorizontal: 16, gap: 16 },
  trendingCardWrapper: { width: 170 },

  pharmacyWrapper: { gap: 12 },
  pharmacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 12,
    ...daisyTheme.shadow.card
  },
  pharmacyIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center' },
  pharmacyInfo: { flex: 1 },
  pharmacyName: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 14, color: '#0C2D6B' },
  pharmacyMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  pharmacyDist: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: '#64748B' },
  metaDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1' },
  pharmacyStatus: { fontFamily: daisyTheme.fonts.bodySemiBold, fontSize: 12 },
  directionBtn: { padding: 4 },

  trackingCard: { borderRadius: 24, overflow: 'hidden', ...daisyTheme.shadow.card },
  trackingGradient: { padding: 20 },
  trackingHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  trackingIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  trackingStatus: { fontFamily: daisyTheme.fonts.heading, fontSize: 16, color: '#FFFFFF' },
  trackingInfo: { fontFamily: daisyTheme.fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  trackBtn: { backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  trackBtnText: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 13, color: daisyTheme.colors.primary },
  progressContainer: { marginTop: 15 },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 3 },

  tipsList: { paddingHorizontal: 16, gap: 12 },
  tipCard: { width: 160, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  tipHeader: { gap: 10 },
  tipIconBox: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  tipTitle: { fontFamily: daisyTheme.fonts.bodyBold, fontSize: 13, color: '#0C2D6B' },
  tipDesc: { fontFamily: daisyTheme.fonts.body, fontSize: 11, color: '#64748B', marginTop: 6 },
});

export default React.memo(HomeScreen);
