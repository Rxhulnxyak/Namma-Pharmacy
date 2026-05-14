import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  ActivityIndicator, TextInput, Switch, Dimensions, 
  Animated, Pressable, Platform
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { 
  Camera, Image as ImageIcon, X, 
  AlertCircle, ChevronRight, Info, Plus, Upload,
  ShieldCheck, FileText, ArrowLeft, Send
} from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import { useUploadPrescriptionMutation } from '../../../src/store/api/prescriptionApi';
import daisyTheme from '../../../src/theme/daisyTheme';

const { width } = Dimensions.get('window');

export default function UploadScreen() {
  const insets = useSafeAreaInsets();
  const [uploadPrescription, { isLoading: isUploading }] = useUploadPrescriptionMutation();
  
  // ── FORM STATE ──────────────────────────────
  const [selectedImages, setSelectedImages] = useState<Array<{ uri: string; mimeType?: string }>>([]);
  const [patientName, setPatientName] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [notes, setNotes] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  
  // ── UI STATE ────────────────────────────────
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadZoneError, setUploadZoneError] = useState(false);
  const [showSourceModal, setShowSourceModal] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // ── PICKERS ─────────────────────────────────
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setUploadError('Photo library permission is required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsMultipleSelection: true,
      selectionLimit: 5 - selectedImages.length,
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets.length > 0) {
      const newImages = result.assets.map(a => ({ uri: a.uri, mimeType: a.mimeType }));
      setSelectedImages(prev => [...prev, ...newImages].slice(0, 5));
      setUploadZoneError(false);
      setUploadError(null);
    }
    setShowSourceModal(false);
  };

  const pickFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      setUploadError('Camera permission is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets.length > 0) {
      setSelectedImages(prev => [...prev, { uri: result.assets[0].uri, mimeType: result.assets[0].mimeType }].slice(0, 5));
      setUploadZoneError(false);
      setUploadError(null);
    }
    setShowSourceModal(false);
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  // ── UPLOAD HANDLER ──────────────────────────
  const handleUpload = async () => {
    if (selectedImages.length === 0) {
      setUploadZoneError(true);
      setUploadError('Please select at least one prescription image');
      triggerShake();
      return;
    }

    setUploadZoneError(false);
    setUploadError(null);

    const formData = new FormData();
    selectedImages.forEach((img, i) => {
      formData.append('images', {
        uri: img.uri,
        name: `prescription_${Date.now()}_${i}.jpg`,
        type: img.mimeType || 'image/jpeg',
      } as any);
    });

    if (patientName.trim()) formData.append('patientName', patientName.trim());
    if (doctorName.trim()) formData.append('doctorName', doctorName.trim());
    if (notes.trim()) formData.append('notes', notes.trim());
    formData.append('isUrgent', isUrgent ? 'true' : 'false');

    try {
      const result = await uploadPrescription(formData).unwrap();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Successfully uploaded! Navigate to success screen
      router.replace({
        pathname: '/prescription/success',
        params: { 
          prescriptionId: result.data._id,
          trackingId: result.data.trackingId
        }
      });

    } catch (error: any) {
      console.error('❌ Upload Failed:', JSON.stringify(error));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const errorMessage = error?.data?.error || error?.error || 'Upload failed. Check your connection.';
      setUploadError(errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* PROFESSIONAL HEADER WITH SAFE AREA */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={15}>
            <ArrowLeft size={24} color="#0C2D6B" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Upload Prescription</Text>
            <View style={styles.secureRow}>
              <ShieldCheck size={12} color={daisyTheme.colors.success} />
              <Text style={styles.headerSubtitle}>Secure · Encrypted · Verified</Text>
            </View>
          </View>
          <View style={styles.badgeContainer}>
            {selectedImages.length > 0 && (
              <MotiView from={{ scale: 0 }} animate={{ scale: 1 }} style={styles.countBadge}>
                <Text style={styles.countText}>{selectedImages.length}/5</Text>
              </MotiView>
            )}
          </View>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* UPLOAD ZONE */}
        <Animated.View style={[{ transform: [{ translateX: shakeAnim }] }]}>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => setShowSourceModal(true)}
            style={[styles.uploadZone, uploadZoneError && styles.uploadZoneError]}
          >
            {selectedImages.length === 0 ? (
              <View style={styles.emptyZone}>
                <View style={styles.iconBg}>
                  <Upload size={32} color={daisyTheme.colors.primary} />
                </View>
                <Text style={styles.zoneTitle}>Tap to select images</Text>
                <Text style={styles.zoneText}>Camera or Photo Library (Max 5)</Text>
              </View>
            ) : (
              <View style={styles.imageGrid}>
                {selectedImages.map((img, index) => (
                  <View key={index} style={styles.thumbnailWrapper}>
                    <View style={styles.imageThumb}>
                      <Animated.Image source={{ uri: img.uri }} style={styles.image} />
                    </View>
                    <TouchableOpacity style={styles.removeBtn} onPress={() => removeImage(index)}>
                      <X size={14} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                ))}
                {selectedImages.length < 5 && (
                  <TouchableOpacity style={styles.addMoreBtn} onPress={() => setShowSourceModal(true)}>
                    <Plus size={24} color={daisyTheme.colors.primary} />
                    <Text style={styles.addMoreText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* ERROR BANNER */}
        <AnimatePresence>
          {uploadError && (
            <MotiView 
              from={{ opacity: 0, translateY: -10 }}
              animate={{ opacity: 1, translateY: 0 }}
              exit={{ opacity: 0, translateY: -10 }}
              style={styles.errorBanner}
            >
              <AlertCircle size={18} color="#C62828" />
              <Text style={styles.errorText}>{uploadError}</Text>
              <TouchableOpacity onPress={() => setUploadError(null)} hitSlop={15}>
                <X size={16} color="#C62828" />
              </TouchableOpacity>
            </MotiView>
          )}
        </AnimatePresence>

        {/* FORM CARDS */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FileText size={18} color="#0C2D6B" />
            <Text style={styles.cardTitle}>Patient Details (Optional)</Text>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>PATIENT NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="Who is this for?"
              value={patientName}
              onChangeText={setPatientName}
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>DOCTOR NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="Prescribing doctor"
              value={doctorName}
              onChangeText={setDoctorName}
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>ADDITIONAL NOTES</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any specific delivery instructions..."
              multiline
              numberOfLines={3}
              value={notes}
              onChangeText={setNotes}
              placeholderTextColor="#94A3B8"
            />
          </View>
        </View>

        {/* URGENT TOGGLE */}
        <View style={styles.urgentCard}>
          <View style={styles.urgentInfo}>
            <View style={styles.urgentIconCircle}>
              <Text style={{ fontSize: 20 }}>🚨</Text>
            </View>
            <View>
              <Text style={styles.urgentTitle}>Mark as Urgent</Text>
              <Text style={styles.urgentSub}>Instant alert for our pharmacist</Text>
            </View>
          </View>
          <Switch
            value={isUrgent}
            onValueChange={v => {
              setIsUrgent(v);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            trackColor={{ false: '#E2E8F0', true: '#FECACA' }}
            thumbColor={isUrgent ? '#DC2626' : '#F8FAFC'}
          />
        </View>

        {/* GUIDELINES */}
        <View style={styles.guideBox}>
          <Info size={18} color="#1565C0" />
          <View style={{ flex: 1 }}>
            <Text style={styles.guideTitle}>Guidelines for Approval</Text>
            <Text style={styles.guideItem}>• Paper must be flat and well-lit</Text>
            <Text style={styles.guideItem}>• Doctor's seal and sign must be visible</Text>
          </View>
        </View>
      </ScrollView>

      {/* STICKY FOOTER */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity 
          style={[styles.uploadBtn, (isUploading || selectedImages.length === 0) && styles.uploadBtnDisabled]}
          onPress={handleUpload}
          disabled={isUploading || selectedImages.length === 0}
        >
          {isUploading ? (
            <View style={styles.btnRow}>
              <ActivityIndicator color="#FFF" size="small" />
              <Text style={styles.uploadBtnText}>Uploading...</Text>
            </View>
          ) : (
            <View style={styles.btnRow}>
              <Text style={styles.uploadBtnText}>
                {selectedImages.length === 0 ? 'Select Images' : `Upload ${selectedImages.length} Images`}
              </Text>
              <Send size={18} color="#FFF" />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* SOURCE BOTTOM SHEET MODAL (SIMPLE) */}
      <AnimatePresence>
        {showSourceModal && (
          <Pressable style={styles.modalOverlay} onPress={() => setShowSourceModal(false)}>
            <MotiView 
              from={{ translateY: 300 }}
              animate={{ translateY: 0 }}
              exit={{ translateY: 300 }}
              style={styles.modalSheet}
            >
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Choose Source</Text>
              
              <TouchableOpacity style={styles.modalBtn} onPress={pickFromCamera}>
                <Camera size={22} color="#FFF" />
                <Text style={styles.modalBtnText}>Take a Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnSecondary]} onPress={pickFromGallery}>
                <ImageIcon size={22} color={daisyTheme.colors.primary} />
                <Text style={[styles.modalBtnText, { color: daisyTheme.colors.primary }]}>Select from Device</Text>
              </TouchableOpacity>
            </MotiView>
          </Pressable>
        )}
      </AnimatePresence>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  headerContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  headerTitleContainer: { flex: 1, marginLeft: 15 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0C2D6B' },
  secureRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  headerSubtitle: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  badgeContainer: { width: 45, alignItems: 'flex-end' },
  countBadge: { backgroundColor: '#1565C0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  countText: { color: '#FFF', fontSize: 11, fontWeight: '800' },

  scrollContent: { padding: 20, gap: 16 },
  
  uploadZone: { 
    backgroundColor: '#EFF6FF', borderRadius: 24, borderWidth: 2, borderStyle: 'dashed', 
    borderColor: '#BDD6FF', minHeight: 180, justifyContent: 'center', alignItems: 'center' 
  },
  uploadZoneError: { borderColor: '#FECACA', backgroundColor: '#FEF2F2' },
  emptyZone: { alignItems: 'center' },
  iconBg: { width: 60, height: 60, borderRadius: 20, backgroundColor: '#DBEAFE', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  zoneTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  zoneText: { fontSize: 13, color: '#94A3B8', marginTop: 4 },

  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 15 },
  thumbnailWrapper: { width: (width - 100) / 3, height: (width - 100) / 3 * 1.3 },
  imageThumb: { flex: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: '#FFF' },
  image: { width: '100%', height: '100%' },
  removeBtn: { position: 'absolute', top: -5, right: -5, width: 22, height: 22, borderRadius: 11, backgroundColor: '#EF4444', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  addMoreBtn: { 
    width: (width - 100) / 3, height: (width - 100) / 3 * 1.3, borderRadius: 12, 
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#BDD6FF', 
    backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', gap: 4
  },
  addMoreText: { fontSize: 12, fontWeight: '700', color: '#1565C0' },

  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FEF2F2', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#FECACA' },
  errorText: { flex: 1, color: '#C62828', fontSize: 13, fontWeight: '600' },

  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#0C2D6B' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '800', color: '#1565C0', letterSpacing: 1, marginBottom: 8 },
  input: { 
    height: 52, backgroundColor: '#F8FAFC', borderRadius: 14, borderWidth: 1.5, 
    borderColor: '#E2E8F0', paddingHorizontal: 16, color: '#0C2D6B', fontSize: 15 
  },
  textArea: { height: 80, paddingTop: 12 },

  urgentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  urgentInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  urgentIconCircle: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  urgentTitle: { fontSize: 15, fontWeight: '700', color: '#0C2D6B' },
  urgentSub: { fontSize: 12, color: '#64748B', marginTop: 1 },

  guideBox: { flexDirection: 'row', gap: 12, backgroundColor: '#F8FBFF', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#E3F2FD' },
  guideTitle: { fontSize: 14, fontWeight: '800', color: '#1565C0' },
  guideItem: { fontSize: 12, color: '#5B7FA6', marginTop: 4 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', paddingHorizontal: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  uploadBtn: { 
    height: 56, borderRadius: 18, backgroundColor: '#1565C0', justifyContent: 'center', 
    alignItems: 'center', shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6
  },
  uploadBtnDisabled: { backgroundColor: '#CBD5E1', shadowOpacity: 0, elevation: 0 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  uploadBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },

  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, gap: 12, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0C2D6B', marginBottom: 10 },
  modalBtn: { height: 60, backgroundColor: '#1565C0', borderRadius: 18, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 15 },
  modalBtnSecondary: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BDD6FF' },
  modalBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' }
});
