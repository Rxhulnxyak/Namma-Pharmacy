import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  UploadStep,
  UploadResult,
} from '../hooks/usePrescriptionUpload';
import daisyTheme from '../theme/daisyTheme';

const { width } = Dimensions.get('window');

interface Props {
  visible: boolean;
  step: UploadStep;
  imageUri: string | null;
  result: UploadResult | null;
  errorMsg: string;
  progress: number;
  onClose: () => void;
  onRetry: () => void;
  onAskAI?: (medicineNames: string) => void;
}

export default function PrescriptionModal({
  visible,
  step,
  imageUri,
  result,
  errorMsg,
  progress,
  onClose,
  onRetry,
  onAskAI,
}: Props) {

  // Animations
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(60)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const ring3 = useRef(new Animated.Value(0)).current;

  // Trigger animation when done
  useEffect(() => {
    if (step === 'done') {
      // Reset
      checkScale.setValue(0);
      checkOpacity.setValue(0);
      slideUp.setValue(60);
      fadeIn.setValue(0);
      ring1.setValue(0);
      ring2.setValue(0);
      ring3.setValue(0);

      // Animate check mark
      Animated.sequence([
        Animated.delay(200),
        Animated.parallel([
          Animated.spring(checkScale, {
            toValue: 1,
            tension: 50,
            friction: 3,
            useNativeDriver: true,
          }),
          Animated.timing(checkOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      // Animate rings
      const animateRing = (ring: Animated.Value, delay: number) => {
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.parallel([
              Animated.timing(ring, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
              }),
            ]),
            Animated.timing(ring, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        ).start();
      };

      animateRing(ring1, 400);
      animateRing(ring2, 800);
      animateRing(ring3, 1200);

      // Slide up content
      Animated.parallel([
        Animated.timing(slideUp, {
          toValue: 0,
          duration: 500,
          delay: 600,
          useNativeDriver: true,
        }),
        Animated.timing(fadeIn, {
          toValue: 1,
          duration: 500,
          delay: 600,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [step]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>

        {/* ── UPLOADING STATE ── */}
        {(step === 'uploading' || step === 'picking') && (
          <View style={styles.uploadingScreen}>
            <LinearGradient
              colors={[daisyTheme.colors.primary, '#2563EB']}
              style={styles.uploadingHeader}
            >
              <Text style={styles.uploadingTitle}>📤 Uploading Prescription</Text>
              <Text style={styles.uploadingSub}>Please wait...</Text>
            </LinearGradient>

            <View style={styles.uploadingBody}>
              {imageUri && (
                <View style={styles.imagePreviewWrap}>
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.imagePreview}
                    resizeMode="contain"
                  />
                  <View style={styles.imageOverlay}>
                    <ActivityIndicator size="large" color="#fff" />
                  </View>
                </View>
              )}

              {/* Progress */}
              <View style={styles.progressSection}>
                <View style={styles.progressBar}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      { width: `${progress}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressPct}>{progress}%</Text>
              </View>

              {/* Steps */}
              <View style={styles.stepsList}>
                {[
                  { icon: '📸', label: 'Image selected', done: true },
                  { icon: '🔄', label: 'Converting...', done: progress > 35 },
                  { icon: '☁️', label: 'Uploading to cloud...', done: progress > 70 },
                  { icon: '💾', label: 'Saving...', done: progress >= 100 },
                ].map((s, i) => (
                  <View key={i} style={styles.stepItem}>
                    <View style={[styles.stepDot, s.done && styles.stepDotDone]}>
                      {s.done ? (
                        <Ionicons name="checkmark" size={12} color="#fff" />
                      ) : (
                        <ActivityIndicator size="small" color="#9CA3AF" />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, s.done && styles.stepLabelDone]}>
                      {s.icon} {s.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* ── ERROR STATE ── */}
        {step === 'error' && (
          <View style={styles.errorScreen}>
            <LinearGradient
              colors={['#7F1D1D', '#EF4444']}
              style={styles.errorHeader}
            >
              <Text style={styles.errorEmoji}>❌</Text>
              <Text style={styles.errorTitle}>Upload Failed</Text>
            </LinearGradient>

            <View style={styles.errorBody}>
              <Text style={styles.errorMsg}>{errorMsg}</Text>

              <View style={styles.errorTipsCard}>
                <Text style={styles.tipsTitle}>💡 Try these:</Text>
                {[
                  'Check internet connection',
                  'Try a smaller image',
                  'Restart app and try again',
                  'Contact support if issue persists',
                ].map((tip, i) => (
                  <View key={i} style={styles.tipRow}>
                    <View style={styles.tipDot} />
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.errorActions}>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={() => {
                    onClose();
                    setTimeout(onRetry, 400);
                  }}
                >
                  <Ionicons name="refresh" size={20} color="#fff" />
                  <Text style={styles.retryText}>Try Again</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* ── SUCCESS STATE ── */}
        {step === 'done' && result && (
          <View style={styles.successScreen}>
            {/* Success gradient bg */}
            <LinearGradient
              colors={['#064E3B', '#065F46', '#047857']}
              style={styles.successBg}
            >
              {/* Animated rings */}
              {[ring1, ring2, ring3].map((ring, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.ring,
                    {
                      width: 120 + i * 60,
                      height: 120 + i * 60,
                      borderRadius: (120 + i * 60) / 2,
                      opacity: ring.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0.4, 0.2, 0],
                      }),
                      transform: [{
                        scale: ring.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1.8],
                        }),
                      }],
                    },
                  ]}
                />
              ))}

              {/* Check mark */}
              <Animated.View
                style={[
                  styles.checkCircle,
                  {
                    transform: [{ scale: checkScale }],
                    opacity: checkOpacity,
                  },
                ]}
              >
                <Ionicons name="checkmark" size={52} color="#fff" />
              </Animated.View>

              <Text style={styles.successTitle}>Uploaded Successfully!</Text>
              <Text style={styles.successSubtitle}>Your prescription is with us</Text>
            </LinearGradient>

            {/* Content */}
            <Animated.ScrollView
              style={[
                styles.successContent,
                {
                  transform: [{ translateY: slideUp }],
                  opacity: fadeIn,
                },
              ]}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.successScrollContent}
            >
              {/* Prescription ID */}
              <View style={styles.idCard}>
                <View style={styles.idLeft}>
                  <Text style={styles.idLabel}>Tracking ID</Text>
                  <Text style={styles.idValue}>#{result.trackingId}</Text>
                </View>
                <View style={styles.idIconWrap}>
                  <Ionicons name="receipt-outline" size={24} color="#2563EB" />
                </View>
              </View>

              {/* Uploaded image */}
              {result.images?.[0]?.url && (
                <View style={styles.uploadedCard}>
                  <Text style={styles.uploadedLabel}>📸 Uploaded Prescription</Text>
                  <Image
                    source={{ uri: result.images[0].url }}
                    style={styles.uploadedImg}
                    resizeMode="cover"
                  />
                  <View style={styles.uploadedBadge}>
                    <Ionicons name="cloud-done" size={14} color="#10B981" />
                    <Text style={styles.uploadedBadgeText}>Saved to cloud</Text>
                  </View>
                </View>
              )}

              {/* What happens next */}
              <View style={styles.nextCard}>
                <Text style={styles.nextTitle}>What happens next?</Text>
                {[
                  {
                    step: '1',
                    icon: '👁️',
                    color: '#3B82F6',
                    bg: '#EFF6FF',
                    title: 'Pharmacist Reviews',
                    desc: 'Our pharmacist checks your prescription',
                  },
                  {
                    step: '2',
                    icon: '📞',
                    color: '#10B981',
                    bg: '#ECFDF5',
                    title: 'We Call You',
                    desc: 'You get a call with medicine details & price',
                  },
                  {
                    step: '3',
                    icon: '🚀',
                    color: '#F59E0B',
                    bg: '#FEF3C7',
                    title: 'Fast Delivery',
                    desc: 'Confirm & we deliver to your door',
                  },
                ].map((item) => (
                  <View key={item.step} style={styles.nextItem}>
                    <View style={[styles.nextIconWrap, { backgroundColor: item.bg }]}>
                      <Text style={styles.nextIcon}>{item.icon}</Text>
                    </View>
                    <View style={styles.nextText}>
                      <Text style={[styles.nextItemTitle, { color: item.color }]}>{item.title}</Text>
                      <Text style={styles.nextItemDesc}>{item.desc}</Text>
                    </View>
                    <View style={[styles.nextStep, { backgroundColor: item.bg }]}>
                      <Text style={[styles.nextStepNum, { color: item.color }]}>{item.step}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Info note */}
              <View style={styles.infoNote}>
                <Ionicons name="information-circle" size={18} color="#3B82F6" />
                <Text style={styles.infoNoteText}>
                  You can view all your prescriptions in the Orders tab → My Prescriptions
                </Text>
              </View>

              {/* Done button */}
              <TouchableOpacity
                style={styles.doneButton}
                onPress={onClose}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.doneBtnGradient}
                >
                  <Ionicons name="checkmark-circle" size={22} color="#fff" />
                  <Text style={styles.doneBtnText}>Done</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.ScrollView>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  uploadingScreen: { flex: 1 },
  uploadingHeader: { padding: 24, paddingTop: 60, paddingBottom: 28, alignItems: 'center' },
  uploadingTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  uploadingSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  uploadingBody: { flex: 1, padding: 20, gap: 16 },
  imagePreviewWrap: { borderRadius: 16, overflow: 'hidden', position: 'relative' },
  imagePreview: { width: '100%', height: 220, backgroundColor: '#1F2937' },
  imageOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  progressSection: { gap: 8, alignItems: 'center' },
  progressBar: { width: '100%', height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: 5 },
  progressPct: { fontSize: 14, fontWeight: '700', color: '#2563EB' },
  stepsList: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  stepItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepDotDone: { backgroundColor: '#10B981' },
  stepLabel: { fontSize: 14, color: '#9CA3AF', flex: 1 },
  stepLabelDone: { color: '#111827', fontWeight: '600' },
  errorScreen: { flex: 1 },
  errorHeader: { padding: 24, paddingTop: 60, paddingBottom: 32, alignItems: 'center', gap: 12 },
  errorEmoji: { fontSize: 56 },
  errorTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  errorBody: { flex: 1, padding: 20, gap: 16 },
  errorMsg: { fontSize: 14, color: '#EF4444', textAlign: 'center', lineHeight: 22, backgroundColor: '#FEF2F2', borderRadius: 12, padding: 14 },
  errorTipsCard: { backgroundColor: '#FEF3C7', borderRadius: 16, padding: 16, gap: 10 },
  tipsTitle: { fontSize: 14, fontWeight: '700', color: '#92400E', marginBottom: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#F59E0B', flexShrink: 0 },
  tipText: { fontSize: 13, color: '#78350F', flex: 1 },
  errorActions: { gap: 12, marginTop: 8 },
  retryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#2563EB', borderRadius: 16, paddingVertical: 16 },
  retryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', paddingVertical: 12 },
  cancelText: { fontSize: 14, color: '#6B7280', fontWeight: '600' },
  successScreen: { flex: 1 },
  successBg: { paddingTop: 60, paddingBottom: 40, alignItems: 'center', gap: 12, position: 'relative', overflow: 'hidden' },
  ring: { position: 'absolute', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  checkCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  successTitle: { color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center' },
  successSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center' },
  successContent: { flex: 1, backgroundColor: '#F9FAFB' },
  successScrollContent: { padding: 20, gap: 16, paddingBottom: 40 },
  idCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  idLeft: { gap: 4 },
  idLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
  idValue: { fontSize: 18, fontWeight: '800', color: '#111827', letterSpacing: 0.5 },
  idIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  uploadedCard: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  uploadedLabel: { fontSize: 13, fontWeight: '700', color: '#374151', padding: 14, paddingBottom: 8 },
  uploadedImg: { width: '100%', height: 180, backgroundColor: '#F3F4F6' },
  uploadedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 12, backgroundColor: '#F0FDF4' },
  uploadedBadgeText: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  nextCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  nextTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  nextItem: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  nextIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  nextIcon: { fontSize: 22 },
  nextText: { flex: 1, gap: 3 },
  nextItemTitle: { fontSize: 13, fontWeight: '700' },
  nextItemDesc: { fontSize: 12, color: '#6B7280', lineHeight: 18 },
  nextStep: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  nextStepNum: { fontSize: 13, fontWeight: '800' },
  infoNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#BFDBFE' },
  infoNoteText: { fontSize: 13, color: '#1D4ED8', flex: 1, lineHeight: 20 },
  doneButton: { borderRadius: 18, overflow: 'hidden', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8, marginTop: 4, marginBottom: 20 },
  doneBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18 },
  doneBtnText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
});
