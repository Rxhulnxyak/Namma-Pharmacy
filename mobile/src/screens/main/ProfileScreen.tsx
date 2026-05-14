import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable,
  StyleSheet, Alert, ActivityIndicator,
  Dimensions, TouchableOpacity
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  MotiView, MotiText, AnimatePresence 
} from 'moti';
import {
  User, Package, FileText, MapPin,
  Heart, Bell, HelpCircle, Star,
  Shield, LogOut, ChevronRight,
  Activity, Clock, Edit2, Settings,
  CreditCard, Share2, Info, Moon
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';

import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectUser } from '../../store/slices/authSlice';
import { useLogout } from '../../hooks/useLogout';
import { useGetProfileQuery } from '../../store/api/userApi';
import { api } from '../../store/api/baseApi';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

function ProfileScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user, sessionSeed } = useAppSelector((state) => state.auth);

  const { data: profileData, isLoading, refetch } = useGetProfileQuery(
    { userId: user?._id, sessionSeed: sessionSeed || undefined }, 
    { skip: !user?._id }
  );
  const profile = profileData?.data;
  const stats = profile?.stats;

  const { logout: performLogout } = useLogout();

  const handleLogout = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: performLogout,
        },
      ]
    );
  }, [performLogout]);

  const menuSections = [
    {
      title: 'Activity & Orders',
      items: [
        {
          icon: Package,
          label: 'My Orders',
          subtitle: `${stats?.totalOrders || 0} orders placed`,
          onPress: () => navigation.navigate('Orders'),
          color: daisyTheme.colors.primary,
        },
        {
          icon: FileText,
          label: 'Medical Records',
          subtitle: 'Prescriptions & reports',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#8B5CF6',
        },
        {
          icon: MapPin,
          label: 'Saved Addresses',
          subtitle: 'Manage delivery locations',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#10B981',
        },
      ],
    },
    {
      title: 'Health & Wellness',
      items: [
        {
          icon: Heart,
          label: 'Health Profile',
          subtitle: 'Vitals & medical history',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#EF4444',
        },
        {
          icon: Clock,
          label: 'Reminders',
          subtitle: 'Medicine & refill alerts',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#F59E0B',
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: Bell,
          label: 'Notifications',
          subtitle: 'Manage app alerts',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#6366F1',
        },
        {
          icon: Shield,
          label: 'Account Security',
          subtitle: 'Password & verification',
          onPress: () => Alert.alert('Coming Soon', 'Feature in development'),
          color: '#06B6D4',
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          subtitle: '24/7 technical assistance',
          onPress: () => Alert.alert('Support', 'Email: support@nexuspharmacy.com'),
          color: '#64748B',
        },
      ],
    },
  ];

  if (isLoading && !profileData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 160 }}
      >
        {/* Premium Header */}
        <LinearGradient 
          colors={[daisyTheme.colors.primary, '#0C2D6B']} 
          style={[styles.header, { paddingTop: insets.top + 20 }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={[styles.headerContent, { marginTop: insets.top + 10 }]}>
            <View style={styles.avatarWrapper}>
              {profile?.avatar ? (
                <Image source={{ uri: profile.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <User size={36} color={daisyTheme.colors.primary} />
                </View>
              )}
              <Pressable 
                style={styles.editBtn}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              >
                <Edit2 size={12} color="#fff" />
              </Pressable>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile?.name || user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{profile?.email || user?.email || ''}</Text>
              <View style={styles.badgeRow}>
                <View style={styles.memberBadge}>
                  <Star size={12} color="#F59E0B" fill="#F59E0B" />
                  <Text style={styles.badgeText}>Elite Gold</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Points Bar */}
          <BlurView intensity={30} tint="light" style={styles.pointsCard}>
            <View style={styles.pointsInfo}>
              <View>
                <Text style={styles.pointsLabel}>Loyalty Points</Text>
                <Text style={styles.pointsValue}>{stats?.loyaltyPoints || 0}</Text>
              </View>
              <TouchableOpacity style={styles.redeemBtn}>
                <Text style={styles.redeemText}>Redeem</Text>
              </TouchableOpacity>
            </View>
          </BlurView>
        </LinearGradient>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Orders', value: stats?.totalOrders || 0, icon: Package, color: daisyTheme.colors.primary },
            { label: 'Wishlist', value: stats?.wishlistCount || 0, icon: Heart, color: '#EF4444' },
            { label: 'Saved', value: '4', icon: MapPin, color: '#10B981' },
          ].map((stat, idx) => (
            <MotiView 
              key={stat.label}
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 100 }}
              style={styles.statCard}
            >
              <View style={[styles.statIconBg, { backgroundColor: stat.color + '10' }]}>
                <stat.icon size={18} color={stat.color} />
              </View>
              <Text style={styles.statVal}>{stat.value}</Text>
              <Text style={styles.statLab}>{stat.label}</Text>
            </MotiView>
          ))}
        </View>

        {/* Menu Sections */}
        {menuSections.map((section, sIdx) => (
          <View 
            key={section.title}
            style={styles.menuSection}
          >
            <Text style={styles.menuTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, iIdx) => (
                <Pressable 
                  key={item.label}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: '#F1F5F9' },
                    iIdx === section.items.length - 1 && { borderBottomWidth: 0 }
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    item.onPress();
                  }}
                >
                  <View style={[styles.itemIconBg, { backgroundColor: item.color + '15' }]}>
                    <item.icon size={20} color={item.color} strokeWidth={2.5} />
                  </View>
                  <View style={styles.itemText}>
                    <Text style={styles.itemLabel}>{item.label}</Text>
                    <Text style={styles.itemSub}>{item.subtitle}</Text>
                  </View>
                  <ChevronRight size={18} color="#94A3B8" />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {/* Footer Actions */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color={daisyTheme.colors.error} strokeWidth={2.5} />
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>Nexus Pharmacy v2.0.4 Premium</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  header: { paddingHorizontal: 24, paddingBottom: 32, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 24 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  avatarPlaceholder: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  editBtn: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: daisyTheme.colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#FFFFFF' },
  profileEmail: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.7)' },
  badgeRow: { flexDirection: 'row', marginTop: 4 },
  memberBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFFFFF' },

  pointsCard: { borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.1)' },
  pointsInfo: { padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pointsLabel: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' },
  pointsValue: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#FFFFFF' },
  redeemBtn: { backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  redeemText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  statsGrid: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginTop: -20 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, alignItems: 'center', ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  statIconBg: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statVal: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  statLab: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#94A3B8' },

  menuSection: { paddingHorizontal: 20, marginTop: 28 },
  menuTitle: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginBottom: 12, marginLeft: 4 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden', ...daisyTheme.shadow.card, shadowOpacity: 0.05 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  itemIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  itemText: { flex: 1, gap: 2 },
  itemLabel: { fontSize: 15, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B' },
  itemSub: { fontSize: 12, fontFamily: daisyTheme.fonts.body, color: '#94A3B8' },

  footer: { marginTop: 32, paddingHorizontal: 20, alignItems: 'center', gap: 16 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', height: 56, borderRadius: 20, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FEE2E2' },
  logoutButtonText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.error },
  versionText: { fontSize: 12, fontFamily: daisyTheme.fonts.bodyMedium, color: '#CBD5E1' },
});

export default React.memo(ProfileScreen);
