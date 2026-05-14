import React, { useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  SafeAreaView, Dimensions, Linking, Pressable 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MotiView } from 'moti';
import { 
  Check, Copy, Clock, ChevronRight, 
  Phone, MessageSquare, AlertTriangle, Home, Search
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle } from 'react-native-svg';
import { PharmacistContactCard } from '../../components/prescription/PharmacistContactCard';

const { width, height } = Dimensions.get('window');

export default function PrescriptionSuccessScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { prescriptionId, trackingId, message } = route.params || {
    prescriptionId: 'N/A',
    trackingId: 'RX-PENDING',
    message: 'Prescription Uploaded!'
  };

  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(trackingId);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER SECTION */}
        <View style={styles.header}>
          <SafeAreaView>
            <View style={styles.headerContent}>
              {/* SUCCESS ANIMATION (Step 1, 2, 3 combined with Moti) */}
              <View style={styles.animationContainer}>
                <MotiView
                  from={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 10 }}
                  style={styles.outerRing}
                />
                <MotiView
                  from={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, delay: 150 }}
                  style={styles.innerCircle}
                >
                  <MotiView
                    from={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 400, duration: 300 }}
                  >
                    <Check size={40} color="#FFF" strokeWidth={4} />
                  </MotiView>
                </MotiView>
              </View>

              <MotiView
                from={{ translateY: 16, opacity: 0 }}
                animate={{ translateY: 0, opacity: 1 }}
                transition={{ delay: 500, duration: 400 }}
                style={styles.headerTextContainer}
              >
                <Text style={styles.successTitle}>Prescription Uploaded!</Text>
                <Text style={styles.successSubtitle}>We received your prescription</Text>
              </MotiView>
            </View>
          </SafeAreaView>

          {/* WAVE DIVIDER */}
          <View style={styles.waveContainer}>
            <Svg height="60" width={width} viewBox={`0 0 ${width} 60`}>
              <Path
                d={`M0 20 C ${width/4} 40, ${width*3/4} 0, ${width} 20 L${width} 60 L0 60 Z`}
                fill="#F8FAFC"
              />
            </Svg>
          </View>
        </View>

        {/* BODY CONTENT */}
        <View style={styles.body}>
          {/* TRACKING ID CARD */}
          <MotiView 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 700 }}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardLabel}>TRACKING ID</Text>
                <Text style={styles.trackingId}>{trackingId}</Text>
              </View>
              <TouchableOpacity 
                style={[styles.copyBtn, copied && styles.copyBtnSuccess]} 
                onPress={copyToClipboard}
              >
                {copied ? (
                  <Text style={styles.copyBtnText}>Copied!</Text>
                ) : (
                  <>
                    <Copy size={16} color="#1565C0" />
                    <Text style={styles.copyBtnText}>Copy</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.cardFooterText}>Save this ID to track your prescription</Text>
          </MotiView>

          {/* ESTIMATED TIME CARD */}
          <MotiView 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 800 }}
            style={[styles.card, styles.infoCard]}
          >
            <View style={styles.infoRow}>
              <View style={styles.infoIconBg}>
                <Clock size={24} color="#1565C0" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Review time</Text>
                <Text style={styles.infoValue}>Within 30 minutes</Text>
                <Text style={styles.infoSub}>Mon-Sat, 9:00 AM – 9:00 PM</Text>
              </View>
            </View>
          </MotiView>

          {/* STATUS TIMELINE */}
          <MotiView 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 900 }}
            style={styles.card}
          >
            <Text style={styles.sectionTitle}>Prescription Journey</Text>
            
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.timelineDot, styles.dotDone]}>
                    <Check size={12} color="#FFF" strokeWidth={3} />
                  </View>
                  <View style={[styles.timelineLine, styles.lineDone]} />
                </View>
                <View style={styles.timelineRight}>
                  <Text style={styles.timelineTitle}>Prescription Received</Text>
                  <Text style={styles.timelineTime}>Just now</Text>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <MotiView
                    from={{ scale: 0.9 }}
                    animate={{ scale: 1.1 }}
                    transition={{ type: 'timing', duration: 1000, loop: true }}
                    style={[styles.timelineDot, styles.dotActive]}
                  >
                    <Search size={14} color="#FFF" strokeWidth={3} />
                  </MotiView>
                  <View style={[styles.timelineLine, styles.lineDashed]} />
                </View>
                <View style={styles.timelineRight}>
                  <Text style={styles.timelineTitle}>Under Pharmacist Review</Text>
                  <View style={styles.liveRow}>
                    <MotiView
                      from={{ opacity: 0.3 }}
                      animate={{ opacity: 1 }}
                      transition={{ type: 'timing', duration: 800, loop: true }}
                      style={styles.liveDot}
                    />
                    <Text style={[styles.timelineTime, { color: '#1565C0', fontWeight: '700' }]}>Live</Text>
                    <Text style={styles.timelineTime}> • In progress...</Text>
                  </View>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={styles.timelineDot} />
                  <View style={[styles.timelineLine, styles.lineDashed]} />
                </View>
                <View style={styles.timelineRight}>
                  <Text style={[styles.timelineTitle, styles.textPending]}>Verification</Text>
                  <Text style={styles.timelineTime}>Waiting...</Text>
                </View>
              </View>

              <View style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={styles.timelineDot} />
                </View>
                <View style={styles.timelineRight}>
                  <Text style={[styles.timelineTitle, styles.textPending]}>Approved & Ready to Order</Text>
                  <Text style={styles.timelineTime}>Final step</Text>
                </View>
              </View>
            </View>
          </MotiView>

          {/* PUSH NOTIFICATION NOTE */}
          <MotiView 
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 1000 }}
            style={styles.noteBox}
          >
            <AlertTriangle size={20} color="#D97706" />
            <Text style={styles.noteText}>
              You will receive a push notification when your prescription is reviewed.
            </Text>
          </MotiView>

          {/* CONTACT PHARMACIST */}
          <View style={{ marginTop: 8 }}>
            <PharmacistContactCard 
              prescriptionId={prescriptionId} 
              trackingId={trackingId} 
              variant="compact"
            />
          </View>

          {/* BOTTOM ACTIONS */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={styles.primaryBtn}
              onPress={() => navigation.replace('PrescriptionDetail', { id: prescriptionId })}
            >
              <Text style={styles.primaryBtnText}>Track My Prescription</Text>
              <ChevronRight size={20} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('Main')}
            >
              <Home size={20} color="#64748B" />
              <Text style={styles.secondaryBtnText}>Go to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { backgroundColor: '#F0FDF4', height: height * 0.38, justifyContent: 'flex-end' },
  headerContent: { alignItems: 'center', paddingBottom: 40 },
  animationContainer: { width: 100, height: 100, justifyContent: 'center', alignItems: 'center' },
  outerRing: { 
    position: 'absolute', width: 100, height: 100, borderRadius: 50, 
    backgroundColor: 'rgba(34, 197, 94, 0.15)' 
  },
  innerCircle: { 
    width: 76, height: 76, borderRadius: 38, 
    backgroundColor: '#22C55E', justifyContent: 'center', alignItems: 'center' 
  },
  headerTextContainer: { marginTop: 24, alignItems: 'center' },
  successTitle: { 
    fontFamily: 'Outfit_800ExtraBold', fontSize: 24, 
    color: '#14532D', marginTop: 16 
  },
  successSubtitle: { 
    fontFamily: 'PlusJakartaSans-Medium', fontSize: 15, 
    color: '#5B7FA6', marginTop: 4 
  },
  waveContainer: { position: 'absolute', bottom: -1, width: width },
  
  body: { padding: 20, gap: 16 },
  card: { 
    backgroundColor: '#FFF', borderRadius: 20, padding: 20, 
    borderWidth: 1, borderColor: '#E2E8F0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontSize: 12, fontWeight: '800', color: '#64748B', letterSpacing: 1 },
  trackingId: { fontFamily: 'Outfit_700Bold', fontSize: 22, color: '#1565C0', letterSpacing: 2, marginTop: 4 },
  copyBtn: { 
    flexDirection: 'row', alignItems: 'center', gap: 6, 
    backgroundColor: '#EFF6FF', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 
  },
  copyBtnSuccess: { backgroundColor: '#F0FDF4' },
  copyBtnText: { color: '#1565C0', fontWeight: '800', fontSize: 13 },
  cardFooterText: { fontSize: 12, color: '#94A3B8', marginTop: 12 },

  infoCard: { backgroundColor: '#EFF6FF', borderColor: '#BBDEFB' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  infoIconBg: { 
    width: 48, height: 48, borderRadius: 14, 
    backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' 
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: '#5B7FA6' },
  infoValue: { fontSize: 16, fontWeight: '800', color: '#0C2D6B', marginTop: 2 },
  infoSub: { fontSize: 11, color: '#94A3B8', marginTop: 2 },

  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0C2D6B', marginBottom: 20 },
  timeline: { paddingLeft: 8 },
  timelineItem: { flexDirection: 'row', gap: 16, minHeight: 60 },
  timelineLeft: { alignItems: 'center', width: 28 },
  timelineDot: { 
    width: 28, height: 28, borderRadius: 14, 
    backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0',
    justifyContent: 'center', alignItems: 'center'
  },
  dotDone: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  dotActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  timelineLine: { width: 2, flex: 1, backgroundColor: '#E2E8F0' },
  lineDone: { backgroundColor: '#22C55E' },
  lineDashed: { borderStyle: 'dotted', borderWidth: 1, borderColor: '#BBDEFB' },
  
  timelineRight: { flex: 1, paddingTop: 4 },
  timelineTitle: { fontSize: 14, fontWeight: '700', color: '#0C2D6B' },
  timelineTime: { fontSize: 11, color: '#64748B', marginTop: 2 },
  textPending: { color: '#CBD5E1' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E' },

  noteBox: { 
    flexDirection: 'row', gap: 12, backgroundColor: '#FFFBEB', 
    padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#FDE68A' 
  },
  noteText: { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 20 },

  footer: { marginTop: 20, gap: 12, paddingBottom: 40 },
  primaryBtn: { 
    height: 60, backgroundColor: '#1565C0', borderRadius: 20, 
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6
  },
  primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  secondaryBtn: { 
    height: 56, backgroundColor: 'transparent', borderRadius: 20, 
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 
  },
  secondaryBtnText: { color: '#64748B', fontSize: 15, fontWeight: '700' }
});
