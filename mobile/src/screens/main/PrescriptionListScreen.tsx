import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  FileText,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { useGetMyPrescriptionsQuery } from '../../store/api/prescriptionApi';
import { useAppSelector } from '../../store/hooks';
import { selectUser } from '../../store/slices/authSlice';
import { FlashList } from '@shopify/flash-list';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

const STATUS_CONFIG: any = {
  pending: { bg: '#FFF7ED', text: '#EA580C', icon: Clock, label: 'Pending' },
  under_review: { bg: '#EFF6FF', text: '#2563EB', icon: Clock, label: 'Under Review' },
  approved: { bg: '#F0FDF4', text: '#16A34A', icon: CheckCircle2, label: 'Approved' },
  rejected: { bg: '#FEF2F2', text: '#DC2626', icon: AlertCircle, label: 'Rejected' },
};

const PrescriptionListScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user, sessionSeed } = useAppSelector((state) => state.auth);
  const { data, isLoading, refetch, isFetching } = useGetMyPrescriptionsQuery({ 
    userId: user?._id, 
    sessionSeed: sessionSeed || undefined 
  });
  const prescriptions = data?.data?.prescriptions || [];

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
    const StatusIcon = status.icon;

    return (
      <View style={styles.cardWrapper}>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={styles.card}
          onPress={() => {
            Haptics.selectionAsync();
            navigation.navigate('PrescriptionDetail', { id: item._id });
          }}
        >
          <View style={styles.imageWrapper}>
            <Image 
              source={{ uri: item.images?.[0]?.url || item.imageUrl }} 
              style={styles.image}
              contentFit="cover"
            />
            <View style={[styles.statusMiniBadge, { backgroundColor: status.text }]}>
              <StatusIcon size={12} color="#FFF" />
            </View>
          </View>

          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <Text style={styles.date}>
                {new Date(item.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                <Text style={[styles.statusText, { color: status.text }]}>
                  {status.label}
                </Text>
              </View>
            </View>
            
            <Text style={styles.medicines} numberOfLines={1}>
              {item.suggestedMedicines?.length > 0
                ? item.suggestedMedicines.map((m: any) => m.medicine?.name || m.name || '').join(', ')
                : 'Extracting medicine details...'}
            </Text>
            
            <View style={styles.cardFooter}>
              <View style={styles.idBox}>
                <FileText size={12} color="#94A3B8" />
                <Text style={styles.id}>ID: {item._id.slice(-8).toUpperCase()}</Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Prescriptions</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => navigation.navigate('UploadPrescription')}
        >
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
          <Text style={styles.loadingText}>Fetching Records...</Text>
        </View>
      ) : (
        <FlashList
          data={prescriptions}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ ...styles.listContent, paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
          estimatedItemSize={120}
          refreshControl={
            <RefreshControl 
              refreshing={isFetching} 
              onRefresh={refetch} 
              tintColor={daisyTheme.colors.primary} 
              colors={[daisyTheme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <MotiView 
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={styles.emptyContainer}
            >
              <View style={styles.emptyIconBg}>
                <FileText size={48} color={daisyTheme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No records found</Text>
              <Text style={styles.emptySub}>Upload your medical prescriptions to get digital access and easy ordering.</Text>
              <TouchableOpacity 
                style={styles.uploadBtn}
                onPress={() => navigation.navigate('UploadPrescription')}
              >
                <LinearGradient 
                  colors={[daisyTheme.colors.primary, '#0C2D6B']}
                  style={styles.uploadBtnGradient}
                >
                  <Text style={styles.uploadBtnText}>Upload First Record</Text>
                </LinearGradient>
              </TouchableOpacity>
            </MotiView>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  cardWrapper: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFFFFF',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  addButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: '#EFF6FF' },
  addButtonText: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  listContent: { padding: 20 },
  card: {
    flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 12,
    marginBottom: 16, borderWidth: 1, borderColor: '#F1F5F9',
    ...daisyTheme.shadow.card, shadowOpacity: 0.05,
  },
  imageWrapper: { position: 'relative' },
  image: { width: 84, height: 84, borderRadius: 18, backgroundColor: '#F8FAFC' },
  statusMiniBadge: { position: 'absolute', bottom: -4, right: -4, width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  
  cardContent: { flex: 1, marginLeft: 16, justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 16, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold },
  
  medicines: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B', marginTop: 4 },
  
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  idBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  id: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyMedium, color: '#94A3B8' },

  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 14, fontFamily: daisyTheme.fonts.bodyMedium, color: '#64748B' },

  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyIconBg: { width: 100, height: 100, borderRadius: 40, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  emptySub: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', marginTop: 12, lineHeight: 22 },
  uploadBtn: { marginTop: 32, width: '100%', height: 56, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  uploadBtnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  uploadBtnText: { color: '#FFF', fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold },
});

export default PrescriptionListScreen;
