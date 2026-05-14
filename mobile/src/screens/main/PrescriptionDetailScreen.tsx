import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  ActivityIndicator, Dimensions, Linking, RefreshControl, 
  Image as RNImage, Pressable
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { 
  ArrowLeft, AlertCircle, Pill, 
  Clock, ShieldCheck, CheckCircle2, 
  XCircle, Search, Info, Trash2, 
  ChevronRight, ExternalLink, MessageCircle
} from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';

import { useGetPrescriptionByIdQuery } from '../../store/api/prescriptionApi';
import { usePrescriptionSocket } from '../../hooks/usePrescriptionSocket';
import daisyTheme from '../../theme/daisyTheme';
import { PharmacistContactCard } from '../../components/prescription/PharmacistContactCard';

const { width } = Dimensions.get('window');

export default function PrescriptionDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { id } = route.params;

  const user = useSelector((state: any) => state.auth?.user);
  const { data, isLoading, refetch, isFetching } = useGetPrescriptionByIdQuery(id, {
    pollingInterval: 30000, // Fallback polling every 30s
  });
  const prescription = data?.data;

  // Real-time socket updates
  usePrescriptionSocket(id, user?._id || user?.id || '');

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { 
          color: '#F59E0B', 
          bg: '#FFFBEB', 
          icon: Clock, 
          label: 'Pending Review',
          desc: 'Our pharmacist will verify your prescription soon'
        };
      case 'under_review':
        return { 
          color: '#1565C0', 
          bg: '#EFF6FF', 
          icon: Search, 
          label: 'Under Review',
          desc: 'A pharmacist is currently checking your details'
        };
      case 'verified':
        return { 
          color: '#10B981', 
          bg: '#ECFDF5', 
          icon: ShieldCheck, 
          label: 'Verified',
          desc: 'Prescription is valid. Finalizing medicine list...'
        };
      case 'approved':
        return { 
          color: '#22C55E', 
          bg: '#F0FDF4', 
          icon: CheckCircle2, 
          label: 'Approved',
          desc: 'Review complete. You can now order your medicines'
        };
      case 'rejected':
        return { 
          color: '#EF4444', 
          bg: '#FEF2F2', 
          icon: XCircle, 
          label: 'Rejected',
          desc: 'We couldn\'t process this prescription'
        };
      default:
        return { 
          color: '#64748B', 
          bg: '#F1F5F9', 
          icon: Info, 
          label: 'Unknown',
          desc: 'Checking status...'
        };
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <MotiView
          from={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.loadingBox}
        >
          <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
          <Text style={styles.loadingText}>Fetching prescription...</Text>
        </MotiView>
      </View>
    );
  }

  if (!prescription) {
    return (
      <View style={styles.centerContainer}>
        <AlertCircle size={48} color={daisyTheme.colors.error} />
        <Text style={styles.errorText}>Prescription not found</Text>
        <TouchableOpacity style={styles.backBtnRed} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnRedText}>Back to List</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusConfig = getStatusConfig(prescription.status);
  const StatusIcon = statusConfig.icon;

  return (
    <View style={styles.container}>
      <StatusBarBackground insets={insets} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        <View style={styles.headerCore}>
          <Text style={styles.headerTitle}>Order ID: {prescription.trackingId || id.slice(-8).toUpperCase()}</Text>
          <Text style={styles.headerSub}>Uploaded {new Date(prescription.createdAt).toLocaleDateString()}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('PrescriptionChat', { id: prescription._id })} style={styles.iconBtn}>
          <MessageCircle size={24} color={daisyTheme.colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={daisyTheme.colors.primary} />}
      >
        {/* STATUS BANNER */}
        <MotiView 
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={[styles.statusBanner, { backgroundColor: statusConfig.bg, borderColor: statusConfig.color + '40' }]}
        >
          <View style={[styles.statusIconCircle, { backgroundColor: statusConfig.color + '15' }]}>
            <StatusIcon size={24} color={statusConfig.color} strokeWidth={2.5} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusLabel, { color: statusConfig.color }]}>{statusConfig.label}</Text>
            <Text style={styles.statusDesc}>{statusConfig.desc}</Text>
          </View>
          {prescription.status === 'under_review' && (
            <ActivityIndicator size="small" color={statusConfig.color} />
          )}
        </MotiView>

        {/* PRESCRIPTION IMAGES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Uploaded Documents</Text>
          <Text style={styles.imageCount}>{prescription.images?.length || 0} Images</Text>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageGrid}>
          {prescription.images?.map((img: any, idx: number) => (
            <Pressable key={idx} style={styles.imageWrapper}>
              <Image 
                source={{ uri: img.url }} 
                style={styles.prescriptionImage}
                contentFit="cover"
                transition={300}
              />
              <View style={styles.zoomIcon}>
                <ExternalLink size={12} color="#FFF" />
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* TIMELINE */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tracking Information</Text>
          <View style={styles.timeline}>
            <TimelineItem 
              title="Prescription Received" 
              time={new Date(prescription.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              done={true}
              last={false}
            />
            <TimelineItem 
              title="Verified by Pharmacist" 
              done={['verified', 'approved'].includes(prescription.status)}
              active={prescription.status === 'under_review'}
              last={false}
            />
            <TimelineItem 
              title="Ready for Order" 
              done={prescription.status === 'approved'}
              active={prescription.status === 'verified'}
              last={true}
            />
          </View>
        </View>

        {/* REJECTION NOTE */}
        {prescription.status === 'rejected' && (
          <View style={styles.rejectCard}>
            <XCircle size={20} color="#DC2626" />
            <View style={{ flex: 1 }}>
              <Text style={styles.rejectTitle}>Rejection Reason</Text>
              <Text style={styles.rejectText}>{prescription.rejectionReason || 'The uploaded document was not clear or invalid. Please upload a clear original prescription.'}</Text>
              <TouchableOpacity 
                style={styles.reuploadBtn}
                onPress={() => navigation.replace('UploadPrescription')}
              >
                <Text style={styles.reuploadText}>Upload New Prescription</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* SUGGESTED MEDICINES */}
        {prescription.status === 'approved' && prescription.suggestedMedicines?.length > 0 && (
          <MotiView 
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={styles.orderCard}
          >
            <View style={styles.orderCardHeader}>
              <Pill size={24} color="#1565C0" />
              <View style={{ flex: 1 }}>
                <Text style={styles.orderTitle}>Items Found</Text>
                <Text style={styles.orderSubtitle}>Based on your prescription</Text>
              </View>
            </View>

            <View style={styles.medList}>
              {prescription.suggestedMedicines.map((item: any, idx: number) => (
                <View key={idx} style={styles.medItem}>
                  <View style={styles.medDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.medName}>{item.medicine?.name || 'Medicine'}</Text>
                    <Text style={styles.medDosage}>{item.dosage} • Qty {item.quantity}</Text>
                  </View>
                  <Text style={styles.medPrice}>₹{item.medicine?.price * item.quantity}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.addToCartBtn}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                navigation.navigate('Main', { screen: 'Cart' });
              }}
            >
              <Text style={styles.addToCartText}>Order Medicines Now</Text>
              <ChevronRight size={20} color="#FFF" />
            </TouchableOpacity>
          </MotiView>
        )}

        {/* CONTACT CARD */}
        <View style={{ marginTop: 8 }}>
          <PharmacistContactCard 
            prescriptionId={prescription._id} 
            trackingId={prescription.trackingId} 
            variant="compact"
          />
        </View>

        {/* PHARMACIST NOTE */}
        {prescription.adminNote && (
          <View style={styles.noteBox}>
            <Info size={18} color="#1E40AF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.noteLabel}>Pharmacist's Note:</Text>
              <Text style={styles.noteText}>{prescription.adminNote}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function TimelineItem({ title, time, done, active, last }: any) {
  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineLeft}>
        <View style={[
          styles.timelineDot, 
          done && styles.dotDone, 
          active && styles.dotActive
        ]}>
          {done && <CheckCircle2 size={16} color="#FFF" />}
        </View>
        {!last && <View style={[styles.timelineLine, done && styles.lineDone]} />}
      </View>
      <View style={styles.timelineRight}>
        <Text style={[styles.timelineTitle, done && styles.titleDone, active && styles.titleActive]}>
          {title}
        </Text>
        {time && <Text style={styles.timelineTime}>{time}</Text>}
        {active && (
          <MotiView
            from={{ opacity: 0.3 }}
            animate={{ opacity: 1 }}
            transition={{ type: 'timing', duration: 1000, loop: true }}
          >
            <Text style={styles.liveIndicator}>Processing...</Text>
          </MotiView>
        )}
      </View>
    </View>
  );
}

function StatusBarBackground({ insets }: any) {
  return (
    <View style={{ height: insets.top, backgroundColor: '#FFF' }} />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  loadingBox: { alignItems: 'center', gap: 12 },
  loadingText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  errorText: { color: '#0C2D6B', fontSize: 16, fontWeight: '700', marginTop: 16, marginBottom: 20 },
  backBtnRed: { backgroundColor: '#F1F5F9', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  backBtnRedText: { color: '#0C2D6B', fontWeight: '700' },

  header: { 
    height: 64, flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#FFF', paddingHorizontal: 16, gap: 12,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9'
  },
  iconBtn: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  headerCore: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#0C2D6B' },
  headerSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },

  scrollContent: { padding: 20, gap: 20 },

  statusBanner: { 
    flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, 
    borderWidth: 1.5, gap: 14, shadowColor: '#000', shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 8
  },
  statusIconCircle: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  statusLabel: { fontSize: 16, fontWeight: '800' },
  statusDesc: { fontSize: 12, color: '#64748B', marginTop: 2 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0C2D6B' },
  imageCount: { fontSize: 13, color: '#94A3B8' },
  
  imageGrid: { gap: 12 },
  imageWrapper: { width: 140, height: 180, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  prescriptionImage: { width: '100%', height: '100%' },
  zoomIcon: { position: 'absolute', bottom: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },

  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#0C2D6B', marginBottom: 20 },
  
  timeline: { paddingLeft: 4 },
  timelineItem: { flexDirection: 'row', gap: 16, minHeight: 60 },
  timelineLeft: { width: 32, alignItems: 'center' },
  timelineDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#F1F5F9', zIndex: 2, justifyContent: 'center', alignItems: 'center' },
  dotDone: { backgroundColor: '#22C55E' },
  dotActive: { backgroundColor: '#1565C0', borderWidth: 4, borderColor: '#DBEAFE' },
  timelineLine: { width: 2, flex: 1, backgroundColor: '#F1F5F9', marginTop: -4, marginBottom: -4 },
  lineDone: { backgroundColor: '#22C55E' },
  timelineRight: { flex: 1, paddingTop: 2 },
  timelineTitle: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  titleDone: { color: '#0C2D6B', fontWeight: '700' },
  titleActive: { color: '#1565C0', fontWeight: '700' },
  timelineTime: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
  liveIndicator: { fontSize: 11, color: '#1565C0', fontWeight: '700', marginTop: 4 },

  rejectCard: { flexDirection: 'row', gap: 16, backgroundColor: '#FEF2F2', padding: 20, borderRadius: 24, borderWidth: 1.5, borderColor: '#FCA5A5' },
  rejectTitle: { fontSize: 15, fontWeight: '800', color: '#991B1B' },
  rejectText: { fontSize: 13, color: '#B91C1C', marginTop: 6, lineHeight: 18 },
  reuploadBtn: { marginTop: 12, backgroundColor: '#DC2626', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, alignSelf: 'flex-start' },
  reuploadText: { color: '#FFF', fontSize: 13, fontWeight: '700' },

  orderCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#DBEAFE', shadowColor: '#1565C0', shadowOpacity: 0.1, shadowRadius: 15 },
  orderCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  orderTitle: { fontSize: 18, fontWeight: '800', color: '#0C2D6B' },
  orderSubtitle: { fontSize: 13, color: '#64748B' },
  medList: { gap: 16, marginBottom: 24 },
  medItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  medDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#1565C0' },
  medName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  medDosage: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  medPrice: { fontSize: 15, fontWeight: '800', color: '#1565C0' },
  addToCartBtn: { height: 56, backgroundColor: '#1565C0', borderRadius: 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  addToCartText: { color: '#FFF', fontSize: 15, fontWeight: '800' },

  noteBox: { 
    flexDirection: 'row', gap: 12, backgroundColor: '#EFF6FF', 
    padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#DBEAFE' 
  },
  noteLabel: { fontSize: 13, fontWeight: '800', color: '#1E40AF', marginBottom: 2 },
  noteText: { fontSize: 13, color: '#1E40AF', lineHeight: 18 }
});
