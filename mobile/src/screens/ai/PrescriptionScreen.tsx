import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
  Platform,
  Dimensions,
  StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { 
  Ionicons, 
  MaterialCommunityIcons, 
  FontAwesome5,
  Feather
} from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, MotiText, AnimatePresence } from 'moti';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import { useAnalyzePrescriptionMutation } from '../../store/api/aiApi';
import daisyTheme from '../../theme/daisyTheme';

const { width } = Dimensions.get('window');

// ── TYPES ──────────────────────────────────────

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes: string;
}

interface PrescriptionResult {
  medicines: Medicine[];
  doctorName: string;
  patientName: string;
  date: string;
  diagnosis: string;
  rawText: string;
  warnings: string[];
  success: boolean;
  errorMessage?: string;
}

// ── MAIN COMPONENT ──────────────────────────────

export default function PrescriptionScreen() {
  const insets = useSafeAreaInsets();
  const [scanPrescription, { isLoading }] = useAnalyzePrescriptionMutation();

  // State
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<PrescriptionResult | null>(null);
  const [step, setStep] = useState<'idle' | 'picked' | 'scanning' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showRawText, setShowRawText] = useState(false);

  // ── IMAGE PICKER ────────────────────────────

  const requestPermission = async (type: 'camera' | 'gallery'): Promise<boolean> => {
    if (type === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow camera access in Settings.', [{ text: 'OK' }]);
        return false;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow photo library access in Settings.', [{ text: 'OK' }]);
        return false;
      }
    }
    return true;
  };

  const handleCamera = useCallback(async () => {
    const granted = await requestPermission('camera');
    if (!granted) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: true,
        aspect: [3, 4],
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;
      await processImage(result.assets[0].uri);
    } catch (err) {
      Alert.alert('Camera Error', 'Could not open camera.');
    }
  }, []);

  const handleGallery = useCallback(async () => {
    const granted = await requestPermission('gallery');
    if (!granted) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: true,
        aspect: [3, 4],
      });

      if (result.canceled || !result.assets || result.assets.length === 0) return;
      await processImage(result.assets[0].uri);
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not open gallery.');
    }
  }, []);

  const processImage = async (uri: string) => {
    try {
      setImageUri(uri);
      setStep('picked');
      setResult(null);
      setErrorMsg('');

      await new Promise(resolve => setTimeout(resolve, 500));
      setStep('scanning');

      const base64 = await imageToBase64(uri);
      if (!base64) throw new Error('Conversion failed');

      const mimeType = getMimeType(uri);
      const response = await scanPrescription({ imageBase64: base64, mimeType }).unwrap();

      setResult(response.data);
      setStep('done');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: any) {
      setStep('error');
      setErrorMsg(err?.data?.message || err?.message || 'Failed to analyze prescription.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const imageToBase64 = async (uri: string): Promise<string | null> => {
    try {
      return await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
    } catch {
      return null;
    }
  };

  const getMimeType = (uri: string): string => {
    const lower = uri.toLowerCase();
    if (lower.includes('.png')) return 'image/png';
    if (lower.includes('.webp')) return 'image/webp';
    return 'image/jpeg';
  };

  const resetAll = () => {
    setImageUri(null);
    setResult(null);
    setStep('idle');
    setErrorMsg('');
    setShowRawText(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Background Decor */}
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.bgCircleTop} />
        <View style={styles.bgCircleBottom} />
      </View>

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <MotiView from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }}>
          <Text style={styles.headerTitle}>AI Scanner</Text>
          <Text style={styles.headerSubtitle}>Intelligent Health Insights</Text>
        </MotiView>
        <TouchableOpacity style={styles.historyBtn}>
          <Feather name="clock" size={20} color={daisyTheme.colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <AnimatePresence>
          {step === 'idle' && (
            <MotiView 
              key="idle"
              from={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={styles.idleWrap}
            >
              <View style={styles.introCard}>
                <LinearGradient colors={['#3B82F6', '#2563EB']} style={styles.introIcon}>
                  <MaterialCommunityIcons name="robot" size={40} color="#FFF" />
                </LinearGradient>
                <Text style={styles.introTitle}>Smart Extraction</Text>
                <Text style={styles.introDesc}>Our AI advanced models will identify medicines, dosages, and doctor notes from your prescription photo.</Text>
              </View>

              <View style={styles.featureGrid}>
                {[
                  { icon: 'pill', label: 'Medicines', color: '#EFF6FF' },
                  { icon: 'calendar-clock', label: 'Dosage', color: '#F0FDF4' },
                  { icon: 'account-alert', label: 'Warnings', color: '#FEF2F2' },
                  { icon: 'badge-account', label: 'Doctor', color: '#FDF2F8' },
                ].map((item, i) => (
                  <View key={i} style={[styles.featureCard, { backgroundColor: item.color }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={24} color={daisyTheme.colors.primary} />
                    <Text style={styles.featureLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.actionBox}>
                <TouchableOpacity activeOpacity={0.9} style={styles.mainAction} onPress={handleCamera}>
                  <LinearGradient colors={['#3B82F6', '#1E40AF']} style={styles.actionGrad}>
                    <Feather name="camera" size={24} color="#FFF" />
                    <Text style={styles.actionText}>Scan Prescription</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity activeOpacity={0.8} style={styles.altAction} onPress={handleGallery}>
                  <Feather name="image" size={20} color={daisyTheme.colors.primary} />
                  <Text style={styles.altActionText}>Choose from Gallery</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.tipsBox}>
                <Text style={styles.tipsTitle}>Pro Tips for AI Accuracy</Text>
                <View style={styles.tipRow}>
                  <Feather name="check-circle" size={14} color="#10B981" />
                  <Text style={styles.tipText}>Keep the paper flat and well-lit.</Text>
                </View>
                <View style={styles.tipRow}>
                  <Feather name="check-circle" size={14} color="#10B981" />
                  <Text style={styles.tipText}>Avoid shadows or glares on the text.</Text>
                </View>
              </View>
            </MotiView>
          )}

          {(step === 'picked' || step === 'scanning') && (
            <MotiView 
              key="scanning"
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              style={styles.previewWrap}
            >
              <View style={styles.imageCard}>
                <Image source={{ uri: imageUri! }} style={styles.previewImage} resizeMode="cover" />
                {step === 'scanning' && (
                  <View style={styles.scanOverlay}>
                    <MotiView
                      from={{ translateY: -150 }}
                      animate={{ translateY: 150 }}
                      transition={{ loop: true, duration: 2000, type: 'timing' }}
                      style={styles.scanLine}
                    >
                      <LinearGradient colors={['rgba(59,130,246,0)', '#3B82F6', 'rgba(59,130,246,0)']} style={{ flex: 1 }} />
                    </MotiView>
                    <BlurView intensity={20} style={styles.scanBadge}>
                      <ActivityIndicator color="#FFF" style={{ marginRight: 10 }} />
                      <Text style={styles.scanBadgeText}>AI is reading text...</Text>
                    </BlurView>
                  </View>
                )}
              </View>
              {step === 'scanning' && (
                <TouchableOpacity style={styles.cancelBtn} onPress={resetAll}>
                  <Text style={styles.cancelBtnText}>Abort Scan</Text>
                </TouchableOpacity>
              )}
            </MotiView>
          )}

          {step === 'error' && (
            <MotiView key="error" style={styles.errorWrap}>
              <View style={styles.errorIconBg}>
                <MaterialCommunityIcons name="alert-circle-outline" size={64} color={daisyTheme.colors.error} />
              </View>
              <Text style={styles.errorTitle}>Analysis Failed</Text>
              <Text style={styles.errorDesc}>{errorMsg}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={resetAll}>
                <Text style={styles.retryBtnText}>Pick Another Photo</Text>
              </TouchableOpacity>
            </MotiView>
          )}

          {step === 'done' && result && (
            <MotiView key="done" style={styles.resultWrap}>
              <View style={styles.successBadge}>
                <Feather name="check-circle" size={24} color="#FFF" />
                <View>
                  <Text style={styles.successTitle}>Extraction Complete</Text>
                  <Text style={styles.successDesc}>Found {result.medicines.length} medicines</Text>
                </View>
              </View>

              <View style={styles.overviewCard}>
                <View style={styles.statRow}>
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Doctor</Text>
                    <Text style={styles.statValue}>{result.doctorName || 'Not identified'}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Patient</Text>
                    <Text style={styles.statValue}>{result.patientName || 'Not identified'}</Text>
                  </View>
                </View>
                {result.diagnosis && (
                  <View style={styles.diagnosisBox}>
                    <Text style={styles.diagnosisLabel}>Clinical Impression</Text>
                    <Text style={styles.diagnosisText}>{result.diagnosis}</Text>
                  </View>
                )}
              </View>

              {result.medicines.length > 0 && (
                <View style={styles.medsSection}>
                  <Text style={styles.sectionHeading}>Detected Medicines</Text>
                  {result.medicines.map((med, idx) => (
                    <MotiView 
                      key={idx} 
                      from={{ opacity: 0, translateX: -10 }} 
                      animate={{ opacity: 1, translateX: 0 }} 
                      transition={{ delay: idx * 100 }}
                      style={styles.medCard}
                    >
                      <View style={styles.medIconWrap}>
                        <MaterialCommunityIcons name="pill" size={24} color={daisyTheme.colors.primary} />
                      </View>
                      <View style={styles.medDetails}>
                        <Text style={styles.medName}>{med.name}</Text>
                        <Text style={styles.medInfo}>{med.dosage} • {med.frequency}</Text>
                        {med.duration && <Text style={styles.medDuration}>Duration: {med.duration}</Text>}
                      </View>
                    </MotiView>
                  ))}
                </View>
              )}

              {result.warnings.length > 0 && (
                <View style={styles.warningBox}>
                  <View style={styles.warningHeader}>
                    <Feather name="alert-triangle" size={18} color="#991B1B" />
                    <Text style={styles.warningTitle}>Safety Alerts</Text>
                  </View>
                  {result.warnings.map((w, i) => (
                    <Text key={i} style={styles.warningText}>• {w}</Text>
                  ))}
                </View>
              )}

              <TouchableOpacity style={styles.doneBtn} onPress={resetAll}>
                <Text style={styles.doneBtnText}>New Scan</Text>
              </TouchableOpacity>
            </MotiView>
          )}
        </AnimatePresence>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  bgCircleTop: { position: 'absolute', top: -100, right: -50, width: 300, height: 300, borderRadius: 150, backgroundColor: '#EFF6FF', opacity: 0.6 },
  bgCircleBottom: { position: 'absolute', bottom: -150, left: -100, width: 400, height: 400, borderRadius: 200, backgroundColor: '#F0FDF4', opacity: 0.4 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 20 },
  headerTitle: { fontSize: 24, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },
  headerSubtitle: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  historyBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', ...daisyTheme.shadow.card },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 10 },

  // Idle
  idleWrap: { gap: 24 },
  introCard: { backgroundColor: '#FFF', borderRadius: 28, padding: 24, alignItems: 'center', ...daisyTheme.shadow.card },
  introIcon: { width: 80, height: 80, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  introTitle: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginBottom: 12 },
  introDesc: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B', textAlign: 'center', lineHeight: 22 },

  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { flex: 1, minWidth: '45%', borderRadius: 20, padding: 16, alignItems: 'center', gap: 8 },
  featureLabel: { fontSize: 13, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  actionBox: { gap: 12 },
  mainAction: { height: 64, borderRadius: 20, overflow: 'hidden', ...daisyTheme.shadow.button },
  actionGrad: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  actionText: { fontSize: 18, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFF' },
  altAction: { height: 56, borderRadius: 18, borderWidth: 2, borderColor: daisyTheme.colors.primary, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 10 },
  altActionText: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  tipsBox: { backgroundColor: 'rgba(16,185,129,0.05)', borderRadius: 20, padding: 20, gap: 10 },
  tipsTitle: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#065F46', marginBottom: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#047857' },

  // Scanning
  previewWrap: { gap: 20 },
  imageCard: { width: '100%', height: 400, borderRadius: 32, overflow: 'hidden', ...daisyTheme.shadow.card },
  previewImage: { width: '100%', height: '100%' },
  scanOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  scanLine: { width: '100%', height: 80, position: 'absolute' },
  scanBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, overflow: 'hidden' },
  scanBadgeText: { color: '#FFF', fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold },
  cancelBtn: { alignSelf: 'center', padding: 12 },
  cancelBtnText: { color: '#ef4444', fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold },

  // Error
  errorWrap: { alignItems: 'center', paddingVertical: 40 },
  errorIconBg: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  errorTitle: { fontSize: 22, fontFamily: daisyTheme.fonts.heading, color: '#991B1B' },
  errorDesc: { fontSize: 15, fontFamily: daisyTheme.fonts.body, color: '#EF4444', textAlign: 'center', marginTop: 12, marginBottom: 32, paddingHorizontal: 20 },
  retryBtn: { paddingHorizontal: 32, paddingVertical: 16, backgroundColor: '#F1F5F9', borderRadius: 16 },
  retryBtnText: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },

  // Done
  resultWrap: { gap: 20 },
  successBadge: { backgroundColor: '#10B981', borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, ...daisyTheme.shadow.card, shadowColor: '#10B981' },
  successTitle: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#FFF' },
  successDesc: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: 'rgba(255,255,255,0.8)' },

  overviewCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F1F5F9', ...daisyTheme.shadow.card },
  statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  stat: { flex: 1 },
  statLabel: { fontSize: 10, fontFamily: daisyTheme.fonts.bodyBold, color: '#94A3B8', textTransform: 'uppercase' },
  statValue: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#1E293B', marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: '#F1F5F9', marginHorizontal: 12 },
  diagnosisBox: { paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  diagnosisLabel: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B' },
  diagnosisText: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#1E293B', marginTop: 4, fontStyle: 'italic' },

  medsSection: { gap: 12 },
  sectionHeading: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B', marginBottom: 4 },
  medCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: '#F1F5F9' },
  medIconWrap: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  medDetails: { flex: 1 },
  medName: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#1E293B' },
  medInfo: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  medDuration: { fontSize: 11, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary, marginTop: 4 },

  warningBox: { backgroundColor: '#FEF3C7', borderRadius: 20, padding: 20, gap: 8, borderWidth: 1, borderColor: '#FDE68A' },
  warningHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  warningTitle: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#92400E' },
  warningText: { fontSize: 13, fontFamily: daisyTheme.fonts.body, color: '#B45309', paddingLeft: 24 },

  doneBtn: { height: 56, borderRadius: 18, borderWith: 2, borderColor: '#DDD', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  doneBtnText: { fontSize: 15, fontFamily: daisyTheme.fonts.bodyBold, color: '#64748B' }
});
